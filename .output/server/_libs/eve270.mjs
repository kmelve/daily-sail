import { eveGlobal } from "./eve.mjs";
import { createLogger } from "./eve18.mjs";
import { ROOT_CONTEXT, context } from "./opentelemetry__api2.mjs";
import { object } from "./zod4.mjs";
import { datetime } from "./zod6.mjs";
import { number } from "./zod7.mjs";
import { toErrorMessage, walkCauseChain } from "./eve50.mjs";
import { isVercelEnvironment } from "./eve79.mjs";
import { isEveDevEnvironment, resolveDevelopmentStateDirectory } from "./eve80.mjs";
import { resolveExpectedWorkflowVersion, resolveInstalledPackageInfo } from "./eve106.mjs";
import { isRunExpired, isRunInactive, isRunMissing, isRunNotFound } from "./eve139.mjs";
import { c as c$2 } from "./eve147.mjs";
import { A as A$1, C as C$1, P as P$1, R as R$1, at as at$1, g as g$1, j as j$1, nt as nt$1, st as st$1, tt as tt$1, w as w$1 } from "./eve162.mjs";
import { J as J$2, W as W$2, X as X$2, Y$1 as Y$2, ac$2 as ac$1, af$1, ao$2 as ao$1, ap as ap$1, ar$2 as ar$1, au$2 as au$1, ce$1, d$1 as d$2, dr$1, e, ef$2 as ef$1, el$1, eo$2 as eo, id$1, it as it$1, iu$1, lf as lf$1, lo$2 as lo$1, lr$1, ne as ne$1, oc$2 as oc$1, of$1, op$1, ot$1, ou$1, rc$1, rd$1, rr$1, rt as rt$1, sc$1, sr$2 as sr$1, st$1 as st$2, tl$2 as tl$1, tr$1, u$1 as u$2, ua$2 as ua, uc$1, uf$1, un as un$1, w$1 as w$2, x as x$1 } from "./eve163.mjs";
import { S as S$1, a as a$5, a$1 as a$4, b as b$1, c as c$3, f as f$2, i as i$1, og as og$1, p as p$2, r$2, x as x$2, y as y$2 } from "./eve195.mjs";
import { C as C$2, S as S$2, a as a$6, b as b$2, c as c$4, f as f$3, l as l$2, n as n$2, p as p$3, r as r$3, s as s$2, u as u$3, x as x$3 } from "./eve197.mjs";
import { setWorld } from "./eve202.mjs";
import { findRetiredOwnerRun, routesToOwnerDeployment } from "./eve204.mjs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import n$1, { join } from "node:path";
import { randomBytes } from "node:crypto";
import http from "node:http";
import a$3, { readFileSync } from "node:fs";
import r$1 from "node:zlib";
import { access, chmod, constants as constants$2, mkdir, readFile, readdir, readlink, rename, rm, rmdir, unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import https from "node:https";
import { Transform } from "node:stream";
import { execFile } from "node:child_process";
import { setTimeout as setTimeout$1 } from "node:timers/promises";
import { promisify } from "node:util";
import { Buffer as Buffer$1 } from "node:buffer";
import { EventEmitter } from "node:events";
import { subscribe, unsubscribe } from "node:diagnostics_channel";
import { Server } from "node:tls";
function lifecycleState() {
	return eveGlobal(`eve.workflow-world-lifecycle`, () => ({
		closer: void 0,
		loadPromise: void 0,
		loader: void 0,
		shutdownTasks: []
	}));
}
async function ensureWorkflowWorldInstalled() {
	let e = lifecycleState();
	let t = e.loader;
	t !== void 0 && (e.loadPromise ??= Promise.resolve(t()).then(() => void 0, (t) => {
		throw e.loadPromise = void 0, t;
	}), await e.loadPromise);
}
function registerWorkflowWorldCloser(e) {
	lifecycleState().closer = e;
}
async function closeInstalledWorkflowWorld() {
	let e = lifecycleState();
	e.loadPromise !== void 0 && (await e.loadPromise.catch(() => void 0), e.loadPromise = void 0);
	let t = e.closer;
	e.closer = void 0;
	try {
		t !== void 0 && await t();
	} finally {
		await Promise.allSettled(e.shutdownTasks.splice(0).map((e) => e()));
	}
}
function a$1() {
	let e = typeof process < `u` ? process.env.DEBUG : void 0;
	return typeof e == `string` ? e.includes(`workflow:`) || e === `*` : !1;
}
function o$1(...e) {
	a$1() && console.debug(...e);
}
function s$1(e) {
	let t = {
		keepAlive: !0,
		keepAliveMsecs: e.keepAliveMs,
		maxSockets: e.maxSockets
	};
	return {
		http: new http.Agent(t),
		https: new https.Agent(t)
	};
}
function c$1(e) {
	e.http.destroy(), e.https.destroy();
}
const l$1 = /* @__PURE__ */ new Set([
	204,
	205,
	304
]), u$1 = `ETIMEDOUT`;
function d$1(e, t) {
	return Object.assign(Error(e), { code: t });
}
const f$1 = {
	flush: r$1.constants.Z_SYNC_FLUSH,
	finishFlush: r$1.constants.Z_SYNC_FLUSH
}, p$1 = {
	flush: r$1.constants.BROTLI_OPERATION_FLUSH,
	finishFlush: r$1.constants.BROTLI_OPERATION_FLUSH
};
var m$1 = class extends Transform {
	inner;
	_transform(e, t, n) {
		if (!this.inner) {
			if (e.length === 0) {
				n();
				return;
			}
			let t = (e[0] & 15) == 8 ? r$1.createInflate(f$1) : r$1.createInflateRaw(f$1);
			t.on(`data`, (e) => this.push(e)), t.on(`end`, () => this.push(null)), t.on(`error`, (e) => this.destroy(e)), this.inner = t;
		}
		this.inner.write(e, n);
	}
	_final(e) {
		this.inner ? this.inner.end() : this.push(null), e();
	}
	_destroy(e, t) {
		this.inner?.destroy(), t(e);
	}
};
function h$1(e, a = {}) {
	let { method: o = `GET`, headers: s, body: c, signal: h, agents: g, headersTimeoutMs: _, bodyTimeoutMs: v } = a, y = new URL(e), b = y.protocol === `https:`;
	if (!b && y.protocol !== `http:`) return Promise.reject(/* @__PURE__ */ TypeError(`node:http transport cannot request ${y.protocol}// URLs`));
	let x = function(e) {
		let t = {};
		return e?.forEach((e, n) => {
			t[n] = e;
		}), t;
	}(s), S = c == null ? void 0 : typeof c == `string` ? Buffer$1.from(c, `utf8`) : Buffer$1.from(c.buffer, c.byteOffset, c.byteLength);
	return S && (x[`content-length`] = String(S.byteLength)), `accept-encoding` in x || (x[`accept-encoding`] = `gzip, deflate, br`), new Promise((e, t) => {
		if (h?.aborted) {
			t(h.reason);
			return;
		}
		let a = !1, s, c, C, w = () => {
			clearTimeout(s), clearTimeout(c), s = void 0, c = void 0;
		}, T = (b ? https : http).request(y, {
			method: o,
			headers: x,
			agent: g ? b ? g.https : g.http : void 0
		}), E = () => {
			h?.reason instanceof Error && (C = h.reason), T.destroy(h?.reason);
		};
		h?.addEventListener(`abort`, E, { once: !0 });
		let D = () => {
			h?.removeEventListener(`abort`, E);
		}, O = (e) => {
			w(), D(), a || (a = !0, t(e));
		};
		_ && T.on(`socket`, () => {
			s = setTimeout(() => {
				T.destroy(d$1(`no response headers within ${_}ms`, u$1));
			}, _);
		}), T.on(`error`, O), T.on(`response`, (t) => {
			clearTimeout(s), s = void 0;
			let n = t.statusCode ?? 0;
			if (n < 200 || n > 599) {
				T.destroy(), O(d$1(`origin returned an unusable status line (${n})`, `UNSUPPORTED_STATUS`));
				return;
			}
			let i = function(e) {
				let t = new Headers();
				for (let [n, r] of Object.entries(e.headers)) if (r !== void 0) {
					if (Array.isArray(r)) for (let e of r) t.append(n, e);
					else t.append(n, r);
				}
				return t;
			}(t), h = t.statusMessage ?? ``;
			if (l$1.has(n) || o.toUpperCase() === `HEAD`) {
				t.resume(), w(), D(), a = !0, e(new Response(null, {
					status: n,
					statusText: h,
					headers: i
				}));
				return;
			}
			let g = () => {
				v && (clearTimeout(c), c = setTimeout(() => {
					C = d$1(`no response body progress for ${v}ms`, u$1), T.destroy(C);
				}, v));
			};
			g();
			let _ = function(e) {
				let t = e.headers[`content-encoding`]?.toLowerCase().trim();
				if (!t || t === `identity`) return e;
				let n;
				if (t === `gzip` || t === `x-gzip`) n = r$1.createGunzip(f$1);
				else if (t === `deflate`) n = new m$1();
				else if (t === `br`) n = r$1.createBrotliDecompress(p$1);
				else return e;
				return e.on(`error`, (e) => n.destroy(e)), e.on(`close`, () => {
					e.complete || n.destroy(d$1(`socket hang up`, `ECONNRESET`));
				}), n.on(`close`, () => {
					e.complete || e.destroy();
				}), e.pipe(n);
			}(t);
			_ !== t && (i.delete(`content-encoding`), i.delete(`content-length`));
			let y = function(e, t) {
				let n = !1, r = (e) => {
					n || (n = !0, t.done(), e());
				};
				return new ReadableStream({
					start(n) {
						e.on(`data`, (r) => {
							t.progress(), n.enqueue(new Uint8Array(r)), (n.desiredSize ?? 1) <= 0 && e.pause();
						}), e.on(`end`, () => r(() => n.close())), e.on(`error`, (e) => r(() => n.error(t.failure(e)))), e.on(`close`, () => r(() => n.error(t.failure())));
					},
					pull() {
						e.resume();
					},
					cancel(t) {
						r(() => {}), e.destroy?.(t instanceof Error ? t : void 0);
					}
				});
			}(_, {
				progress: g,
				done: () => {
					w(), D();
				},
				failure: (e) => C ?? e ?? d$1(`socket hang up`, `ECONNRESET`)
			});
			a = !0, e(new Response(y, {
				status: n,
				statusText: h,
				headers: i
			}));
		}), S && T.write(S), T.end();
	});
}
function n() {
	let e = createRequire(import.meta.url);
	return n = () => e, e;
}
var r = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = {
		kClose: Symbol(`close`),
		kDestroy: Symbol(`destroy`),
		kDispatch: Symbol(`dispatch`),
		kUrl: Symbol(`url`),
		kRedirectCacheControl: Symbol(`redirect cache control`),
		kWriting: Symbol(`writing`),
		kResuming: Symbol(`resuming`),
		kQueue: Symbol(`queue`),
		kConnect: Symbol(`connect`),
		kConnecting: Symbol(`connecting`),
		kKeepAliveDefaultTimeout: Symbol(`default keep alive timeout`),
		kKeepAliveMaxTimeout: Symbol(`max keep alive timeout`),
		kKeepAliveTimeoutThreshold: Symbol(`keep alive timeout threshold`),
		kKeepAliveTimeoutValue: Symbol(`keep alive timeout`),
		kKeepAlive: Symbol(`keep alive`),
		kHeadersTimeout: Symbol(`headers timeout`),
		kBodyTimeout: Symbol(`body timeout`),
		kServerName: Symbol(`server name`),
		kLocalAddress: Symbol(`local address`),
		kHost: Symbol(`host`),
		kNoRef: Symbol(`no ref`),
		kBodyUsed: Symbol(`used`),
		kBody: Symbol(`abstracted request body`),
		kRunning: Symbol(`running`),
		kBlocking: Symbol(`blocking`),
		kPending: Symbol(`pending`),
		kSize: Symbol(`size`),
		kBusy: Symbol(`busy`),
		kQueued: Symbol(`queued`),
		kFree: Symbol(`free`),
		kConnected: Symbol(`connected`),
		kClosed: Symbol(`closed`),
		kNeedDrain: Symbol(`need drain`),
		kReset: Symbol(`reset`),
		kDestroyed: Symbol.for(`nodejs.stream.destroyed`),
		kResume: Symbol(`resume`),
		kOnError: Symbol(`on error`),
		kMaxHeadersSize: Symbol(`max headers size`),
		kRunningIdx: Symbol(`running index`),
		kPendingIdx: Symbol(`pending index`),
		kError: Symbol(`error`),
		kClients: Symbol(`clients`),
		kClient: Symbol(`client`),
		kParser: Symbol(`parser`),
		kOnDestroyed: Symbol(`destroy callbacks`),
		kPipelining: Symbol(`pipelining`),
		kSocket: Symbol(`socket`),
		kHostHeader: Symbol(`host header`),
		kConnector: Symbol(`connector`),
		kStrictContentLength: Symbol(`strict content length`),
		kMaxRedirections: Symbol(`maxRedirections`),
		kMaxRequests: Symbol(`maxRequestsPerClient`),
		kProxy: Symbol(`proxy agent options`),
		kCounter: Symbol(`socket request counter`),
		kMaxResponseSize: Symbol(`max response size`),
		kHTTP2Session: Symbol(`http2Session`),
		kHTTP2SessionState: Symbol(`http2Session state`),
		kRetryHandlerDefaultRetry: Symbol(`retry agent default retry`),
		kConstruct: Symbol(`constructable`),
		kListeners: Symbol(`listeners`),
		kHTTPContext: Symbol(`http context`),
		kMaxConcurrentStreams: Symbol(`max concurrent streams`),
		kHTTP2InitialWindowSize: Symbol(`http2 initial window size`),
		kHTTP2ConnectionWindowSize: Symbol(`http2 connection window size`),
		kEnableConnectProtocol: Symbol(`http2session connect protocol`),
		kRemoteSettings: Symbol(`http2session remote settings`),
		kHTTP2Stream: Symbol(`http2session client stream`),
		kPingInterval: Symbol(`ping interval`),
		kNoProxyAgent: Symbol(`no proxy agent`),
		kHttpProxyAgent: Symbol(`http proxy agent`),
		kHttpsProxyAgent: Symbol(`https proxy agent`),
		kSocks5ProxyAgent: Symbol(`socks5 proxy agent`),
		kInterceptorKind: Symbol(`interceptor kind`)
	};
})), i = /* @__PURE__ */ c$2(((e, t) => {
	let n = 0, r, i = Symbol(`kFastTimer`), a = [];
	function o() {
		n += 499;
		let e = 0, t = a.length;
		for (; e < t;) {
			let r = a[e];
			r._state === 0 ? (r._idleStart = n - 499, r._state = 1) : r._state === 1 && n >= r._idleStart + r._idleTimeout && (r._state = -1, r._idleStart = -1, r._onTimeout(r._timerArg)), r._state === -1 ? (r._state = -2, --t !== 0 && (a[e] = a[t])) : ++e;
		}
		a.length = t, a.length !== 0 && s();
	}
	function s() {
		r?.refresh ? r.refresh() : (clearTimeout(r), r = setTimeout(o, 499), r?.unref());
	}
	var c = class {
		[i] = !0;
		_state = -2;
		_idleTimeout = -1;
		_idleStart = -1;
		_onTimeout;
		_timerArg;
		constructor(e, t, n) {
			this._onTimeout = e, this._idleTimeout = t, this._timerArg = n, this.refresh();
		}
		refresh() {
			this._state === -2 && a.push(this), r && a.length !== 1 || s(), this._state = 0;
		}
		clear() {
			this._state = -1, this._idleStart = -1;
		}
	};
	t.exports = {
		setTimeout(e, t, n) {
			return t <= 1e3 ? setTimeout(e, t, n) : new c(e, t, n);
		},
		clearTimeout(e) {
			e[i] ? e.clear() : clearTimeout(e);
		},
		setFastTimeout(e, t, n) {
			return new c(e, t, n);
		},
		clearFastTimeout(e) {
			e.clear();
		},
		now() {
			return n;
		},
		tick(e = 0) {
			n += e - 1e3 + 1, o(), o();
		},
		reset() {
			n = 0, a.length = 0, clearTimeout(r), r = null;
		},
		kFastTimer: i
	};
})), a = /* @__PURE__ */ c$2(((e, t) => {
	let n = Symbol.for(`undici.error.UND_ERR`);
	var r = class extends Error {
		constructor(e, t) {
			super(e, t), this.name = `UndiciError`, this.code = `UND_ERR`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[n] === !0;
		}
		get [n]() {
			return !0;
		}
	};
	let i = Symbol.for(`undici.error.UND_ERR_CONNECT_TIMEOUT`);
	var a = class extends r {
		constructor(e) {
			super(e), this.name = `ConnectTimeoutError`, this.message = e || `Connect Timeout Error`, this.code = `UND_ERR_CONNECT_TIMEOUT`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[i] === !0;
		}
		get [i]() {
			return !0;
		}
	};
	let o = Symbol.for(`undici.error.UND_ERR_HEADERS_TIMEOUT`);
	var s = class extends r {
		constructor(e) {
			super(e), this.name = `HeadersTimeoutError`, this.message = e || `Headers Timeout Error`, this.code = `UND_ERR_HEADERS_TIMEOUT`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[o] === !0;
		}
		get [o]() {
			return !0;
		}
	};
	let c = Symbol.for(`undici.error.UND_ERR_HEADERS_OVERFLOW`);
	var l = class extends r {
		constructor(e) {
			super(e), this.name = `HeadersOverflowError`, this.message = e || `Headers Overflow Error`, this.code = `UND_ERR_HEADERS_OVERFLOW`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[c] === !0;
		}
		get [c]() {
			return !0;
		}
	};
	let u = Symbol.for(`undici.error.UND_ERR_BODY_TIMEOUT`);
	var d = class extends r {
		constructor(e) {
			super(e), this.name = `BodyTimeoutError`, this.message = e || `Body Timeout Error`, this.code = `UND_ERR_BODY_TIMEOUT`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[u] === !0;
		}
		get [u]() {
			return !0;
		}
	};
	let f = Symbol.for(`undici.error.UND_ERR_INVALID_ARG`);
	var p = class extends r {
		constructor(e) {
			super(e), this.name = `InvalidArgumentError`, this.message = e || `Invalid Argument Error`, this.code = `UND_ERR_INVALID_ARG`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[f] === !0;
		}
		get [f]() {
			return !0;
		}
	};
	let m = Symbol.for(`undici.error.UND_ERR_INVALID_RETURN_VALUE`);
	var h = class extends r {
		constructor(e) {
			super(e), this.name = `InvalidReturnValueError`, this.message = e || `Invalid Return Value Error`, this.code = `UND_ERR_INVALID_RETURN_VALUE`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[m] === !0;
		}
		get [m]() {
			return !0;
		}
	};
	let g = Symbol.for(`undici.error.UND_ERR_ABORT`);
	var _ = class extends r {
		constructor(e) {
			super(e), this.name = `AbortError`, this.message = e || `The operation was aborted`, this.code = `UND_ERR_ABORT`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[g] === !0;
		}
		get [g]() {
			return !0;
		}
	};
	let v = Symbol.for(`undici.error.UND_ERR_ABORTED`);
	var y = class extends _ {
		constructor(e) {
			super(e), this.name = `AbortError`, this.message = e || `Request aborted`, this.code = `UND_ERR_ABORTED`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[v] === !0;
		}
		get [v]() {
			return !0;
		}
	};
	let b = Symbol.for(`undici.error.UND_ERR_INFO`);
	var x = class extends r {
		constructor(e) {
			super(e), this.name = `InformationalError`, this.message = e || `Request information`, this.code = `UND_ERR_INFO`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[b] === !0;
		}
		get [b]() {
			return !0;
		}
	};
	let S = Symbol.for(`undici.error.UND_ERR_REQ_CONTENT_LENGTH_MISMATCH`);
	var C = class extends r {
		constructor(e) {
			super(e), this.name = `RequestContentLengthMismatchError`, this.message = e || `Request body length does not match content-length header`, this.code = `UND_ERR_REQ_CONTENT_LENGTH_MISMATCH`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[S] === !0;
		}
		get [S]() {
			return !0;
		}
	};
	let w = Symbol.for(`undici.error.UND_ERR_RES_CONTENT_LENGTH_MISMATCH`);
	var T = class extends r {
		constructor(e) {
			super(e), this.name = `ResponseContentLengthMismatchError`, this.message = e || `Response body length does not match content-length header`, this.code = `UND_ERR_RES_CONTENT_LENGTH_MISMATCH`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[w] === !0;
		}
		get [w]() {
			return !0;
		}
	};
	let E = Symbol.for(`undici.error.UND_ERR_DESTROYED`);
	var D = class extends r {
		constructor(e) {
			super(e), this.name = `ClientDestroyedError`, this.message = e || `The client is destroyed`, this.code = `UND_ERR_DESTROYED`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[E] === !0;
		}
		get [E]() {
			return !0;
		}
	};
	let O = Symbol.for(`undici.error.UND_ERR_CLOSED`);
	var k = class extends r {
		constructor(e) {
			super(e), this.name = `ClientClosedError`, this.message = e || `The client is closed`, this.code = `UND_ERR_CLOSED`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[O] === !0;
		}
		get [O]() {
			return !0;
		}
	};
	let A = Symbol.for(`undici.error.UND_ERR_SOCKET`);
	var j = class extends r {
		constructor(e, t) {
			super(e), this.name = `SocketError`, this.message = e || `Socket error`, this.code = `UND_ERR_SOCKET`, this.socket = t;
		}
		static [Symbol.hasInstance](e) {
			return e && e[A] === !0;
		}
		get [A]() {
			return !0;
		}
	};
	let M = Symbol.for(`undici.error.UND_ERR_NOT_SUPPORTED`);
	var N = class extends r {
		constructor(e) {
			super(e), this.name = `NotSupportedError`, this.message = e || `Not supported error`, this.code = `UND_ERR_NOT_SUPPORTED`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[M] === !0;
		}
		get [M]() {
			return !0;
		}
	};
	let P = Symbol.for(`undici.error.UND_ERR_BPL_MISSING_UPSTREAM`);
	var F = class extends r {
		constructor(e) {
			super(e), this.name = `MissingUpstreamError`, this.message = e || `No upstream has been added to the BalancedPool`, this.code = `UND_ERR_BPL_MISSING_UPSTREAM`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[P] === !0;
		}
		get [P]() {
			return !0;
		}
	};
	let I = Symbol.for(`undici.error.UND_ERR_HTTP_PARSER`);
	var L = class extends Error {
		constructor(e, t, n) {
			super(e), this.name = `HTTPParserError`, this.code = t ? `HPE_${t}` : void 0, this.data = n ? n.toString() : void 0;
		}
		static [Symbol.hasInstance](e) {
			return e && e[I] === !0;
		}
		get [I]() {
			return !0;
		}
	};
	let R = Symbol.for(`undici.error.UND_ERR_RES_EXCEEDED_MAX_SIZE`);
	var z = class extends r {
		constructor(e) {
			super(e), this.name = `ResponseExceededMaxSizeError`, this.message = e || `Response content exceeded max size`, this.code = `UND_ERR_RES_EXCEEDED_MAX_SIZE`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[R] === !0;
		}
		get [R]() {
			return !0;
		}
	};
	let B = Symbol.for(`undici.error.UND_ERR_REQ_RETRY`);
	var V = class extends r {
		constructor(e, t, { headers: n, data: r }) {
			super(e), this.name = `RequestRetryError`, this.message = e || `Request retry error`, this.code = `UND_ERR_REQ_RETRY`, this.statusCode = t, this.data = r, this.headers = n;
		}
		static [Symbol.hasInstance](e) {
			return e && e[B] === !0;
		}
		get [B]() {
			return !0;
		}
	};
	let H = Symbol.for(`undici.error.UND_ERR_RESPONSE`);
	var ee = class extends r {
		constructor(e, t, { headers: n, body: r }) {
			super(e), this.name = `ResponseError`, this.message = e || `Response error`, this.code = `UND_ERR_RESPONSE`, this.statusCode = t, this.body = r, this.headers = n;
		}
		static [Symbol.hasInstance](e) {
			return e && e[H] === !0;
		}
		get [H]() {
			return !0;
		}
	};
	let U = Symbol.for(`undici.error.UND_ERR_PRX_TLS`);
	var W = class extends r {
		constructor(e, t, n = {}) {
			super(t, {
				cause: e,
				...n
			}), this.name = `SecureProxyConnectionError`, this.message = t || `Secure Proxy Connection failed`, this.code = `UND_ERR_PRX_TLS`, this.cause = e;
		}
		static [Symbol.hasInstance](e) {
			return e && e[U] === !0;
		}
		get [U]() {
			return !0;
		}
	};
	let G = Symbol.for(`undici.error.UND_ERR_PRX_CONN`);
	var K = class extends r {
		constructor(e, t, n = {}) {
			super(t, {
				cause: e,
				...n
			}), this.name = `ProxyConnectionError`, this.message = t || `Proxy Connection failed`, this.code = `UND_ERR_PRX_CONN`, this.cause = e;
		}
		static [Symbol.hasInstance](e) {
			return e && e[G] === !0;
		}
		get [G]() {
			return !0;
		}
	};
	let te = Symbol.for(`undici.error.UND_ERR_MAX_ORIGINS_REACHED`);
	var q = class extends r {
		constructor(e) {
			super(e), this.name = `MaxOriginsReachedError`, this.message = e || `Maximum allowed origins reached`, this.code = `UND_ERR_MAX_ORIGINS_REACHED`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[te] === !0;
		}
		get [te]() {
			return !0;
		}
	}, J = class extends r {
		constructor(e, t) {
			super(e), this.name = `Socks5ProxyError`, this.message = e || `SOCKS5 proxy error`, this.code = t || `UND_ERR_SOCKS5`;
		}
	};
	let Y = Symbol.for(`undici.error.UND_ERR_WS_MESSAGE_SIZE_EXCEEDED`);
	t.exports = {
		AbortError: _,
		HTTPParserError: L,
		UndiciError: r,
		HeadersTimeoutError: s,
		HeadersOverflowError: l,
		BodyTimeoutError: d,
		RequestContentLengthMismatchError: C,
		ConnectTimeoutError: a,
		InvalidArgumentError: p,
		InvalidReturnValueError: h,
		RequestAbortedError: y,
		ClientDestroyedError: D,
		ClientClosedError: k,
		InformationalError: x,
		SocketError: j,
		NotSupportedError: N,
		ResponseContentLengthMismatchError: T,
		BalancedPoolMissingUpstreamError: F,
		ResponseExceededMaxSizeError: z,
		RequestRetryError: V,
		ResponseError: ee,
		SecureProxyConnectionError: W,
		ProxyConnectionError: K,
		MaxOriginsReachedError: q,
		Socks5ProxyError: J,
		MessageSizeExceededError: class extends r {
			constructor(e) {
				super(e), this.name = `MessageSizeExceededError`, this.message = e || `Max decompressed message size exceeded`, this.code = `UND_ERR_WS_MESSAGE_SIZE_EXCEEDED`;
			}
			static [Symbol.hasInstance](e) {
				return e && e[Y] === !0;
			}
			get [Y]() {
				return !0;
			}
		}
	};
})), o = /* @__PURE__ */ c$2(((e, t) => {
	let n = /* @__PURE__ */ `Accept.Accept-Encoding.Accept-Language.Accept-Ranges.Access-Control-Allow-Credentials.Access-Control-Allow-Headers.Access-Control-Allow-Methods.Access-Control-Allow-Origin.Access-Control-Expose-Headers.Access-Control-Max-Age.Access-Control-Request-Headers.Access-Control-Request-Method.Age.Allow.Alt-Svc.Alt-Used.Authorization.Cache-Control.Clear-Site-Data.Connection.Content-Disposition.Content-Encoding.Content-Language.Content-Length.Content-Location.Content-Range.Content-Security-Policy.Content-Security-Policy-Report-Only.Content-Type.Cookie.Cross-Origin-Embedder-Policy.Cross-Origin-Opener-Policy.Cross-Origin-Resource-Policy.Date.Device-Memory.Downlink.ECT.ETag.Expect.Expect-CT.Expires.Forwarded.From.Host.If-Match.If-Modified-Since.If-None-Match.If-Range.If-Unmodified-Since.Keep-Alive.Last-Modified.Link.Location.Max-Forwards.Origin.Permissions-Policy.Pragma.Proxy-Authenticate.Proxy-Authorization.RTT.Range.Referer.Referrer-Policy.Refresh.Retry-After.Sec-WebSocket-Accept.Sec-WebSocket-Extensions.Sec-WebSocket-Key.Sec-WebSocket-Protocol.Sec-WebSocket-Version.Server.Server-Timing.Service-Worker-Allowed.Service-Worker-Navigation-Preload.Set-Cookie.SourceMap.Strict-Transport-Security.Supports-Loading-Mode.TE.Timing-Allow-Origin.Trailer.Transfer-Encoding.Upgrade.Upgrade-Insecure-Requests.User-Agent.Vary.Via.WWW-Authenticate.X-Content-Type-Options.X-DNS-Prefetch-Control.X-Frame-Options.X-Permitted-Cross-Domain-Policies.X-Powered-By.X-Requested-With.X-XSS-Protection`.split(`.`), r = {};
	Object.setPrototypeOf(r, null);
	let i = {};
	Object.setPrototypeOf(i, null);
	for (let e = 0; e < n.length; ++e) {
		let t = n[e], i = t.toLowerCase();
		r[t] = r[i] = i;
	}
	t.exports = {
		wellknownHeaderNames: n,
		headerNameLowerCasedRecord: r,
		getHeaderNameAsBuffer: function(e) {
			let t = i[e];
			return t === void 0 && (t = Buffer.from(e)), t;
		}
	};
})), s = /* @__PURE__ */ c$2(((e, t) => {
	let { wellknownHeaderNames: n, headerNameLowerCasedRecord: r } = o();
	var i = class e {
		value = null;
		left = null;
		middle = null;
		right = null;
		code;
		constructor(t, n, r) {
			if (r === void 0 || r >= t.length) throw TypeError(`Unreachable`);
			if ((this.code = t.charCodeAt(r)) > 127) throw TypeError(`key must be ascii string`);
			t.length === ++r ? this.value = n : this.middle = new e(t, n, r);
		}
		add(t, n) {
			let r = t.length;
			if (r === 0) throw TypeError(`Unreachable`);
			let i = 0, a = this;
			for (;;) {
				let o = t.charCodeAt(i);
				if (o > 127) throw TypeError(`key must be ascii string`);
				if (a.code === o) {
					if (r === ++i) {
						a.value = n;
						break;
					}
					if (a.middle !== null) a = a.middle;
					else {
						a.middle = new e(t, n, i);
						break;
					}
				} else if (a.code < o) {
					if (a.left !== null) a = a.left;
					else {
						a.left = new e(t, n, i);
						break;
					}
				} else if (a.right !== null) a = a.right;
				else {
					a.right = new e(t, n, i);
					break;
				}
			}
		}
		search(e) {
			let t = e.length, n = 0, r = this;
			for (; r !== null && n < t;) {
				let i = e[n];
				for (i <= 90 && i >= 65 && (i |= 32); r !== null;) {
					if (i === r.code) {
						if (t === ++n) return r;
						r = r.middle;
						break;
					}
					r = r.code < i ? r.left : r.right;
				}
			}
			return null;
		}
	}, a = class {
		node = null;
		insert(e, t) {
			this.node === null ? this.node = new i(e, t, 0) : this.node.add(e, t);
		}
		lookup(e) {
			return this.node?.search(e)?.value ?? null;
		}
	};
	let s = new a();
	for (let e = 0; e < n.length; ++e) {
		let t = r[n[e]];
		s.insert(t, t);
	}
	t.exports = {
		TernarySearchTree: a,
		tree: s
	};
})), c = /* @__PURE__ */ c$2(((e, t) => {
	let c = (/* @__PURE__ */ n())(`node:assert`), { kDestroyed: l, kBodyUsed: u, kListeners: d, kBody: f } = r(), { IncomingMessage: p } = (/* @__PURE__ */ n())(`node:http`), m = (/* @__PURE__ */ n())(`node:stream`), h = (/* @__PURE__ */ n())(`node:net`), { stringify: g } = (/* @__PURE__ */ n())(`node:querystring`), { EventEmitter: _ } = (/* @__PURE__ */ n())(`node:events`), v = i(), { InvalidArgumentError: y, ConnectTimeoutError: b } = a(), { headerNameLowerCasedRecord: x } = o(), { tree: S } = s(), [C, w] = process.versions.node.split(`.`, 2).map((e) => Number(e));
	var T = class {
		constructor(e) {
			this[f] = e, this[u] = !1;
		}
		async *[Symbol.asyncIterator]() {
			c(!this[u], `disturbed`), this[u] = !0, yield* this[f];
		}
	};
	function E() {}
	function D(e) {
		return e && typeof e == `object` && typeof e.pipe == `function` && typeof e.on == `function`;
	}
	function O(e) {
		if (e === null) return !1;
		if (e instanceof Blob) return !0;
		if (typeof e != `object`) return !1;
		{
			let t = e[Symbol.toStringTag];
			return (t === `Blob` || t === `File`) && (`stream` in e && typeof e.stream == `function` || `arrayBuffer` in e && typeof e.arrayBuffer == `function`);
		}
	}
	function k(e) {
		return e.includes(`?`) || e.includes(`#`);
	}
	function A(e) {
		let t = parseInt(e, 10);
		return t === Number(e) && t >= 0 && t <= 65535;
	}
	function j(e) {
		return e != null && e[0] === `h` && e[1] === `t` && e[2] === `t` && e[3] === `p` && (e[4] === `:` || e[4] === `s` && e[5] === `:`);
	}
	function M(e) {
		if (typeof e == `string`) {
			if (e = new URL(e), !j(e.origin || e.protocol)) throw new y("Invalid URL protocol: the URL must start with `http:` or `https:`.");
			return e;
		}
		if (!e || typeof e != `object`) throw new y(`Invalid URL: The URL argument must be a non-null object.`);
		if (!(e instanceof URL)) {
			if (e.port != null && e.port !== `` && A(e.port) === !1) throw new y(`Invalid URL: port must be a valid integer or a string representation of an integer.`);
			if (e.path != null && typeof e.path != `string`) throw new y(`Invalid URL path: the path must be a string or null/undefined.`);
			if (e.pathname != null && typeof e.pathname != `string`) throw new y(`Invalid URL pathname: the pathname must be a string or null/undefined.`);
			if (e.hostname != null && typeof e.hostname != `string`) throw new y(`Invalid URL hostname: the hostname must be a string or null/undefined.`);
			if (e.origin != null && typeof e.origin != `string`) throw new y(`Invalid URL origin: the origin must be a string or null/undefined.`);
			if (!j(e.origin || e.protocol)) throw new y("Invalid URL protocol: the URL must start with `http:` or `https:`.");
			let t = e.port == null ? e.protocol === `https:` ? 443 : 80 : e.port, n = e.origin == null ? `${e.protocol || ``}//${e.hostname || ``}:${t}` : e.origin, r = e.path == null ? `${e.pathname || ``}${e.search || ``}` : e.path;
			return n[n.length - 1] === `/` && (n = n.slice(0, n.length - 1)), r && r[0] !== `/` && (r = `/${r}`), new URL(`${n}${r}`);
		}
		if (!j(e.origin || e.protocol)) throw new y("Invalid URL protocol: the URL must start with `http:` or `https:`.");
		return e;
	}
	function N(e) {
		return !(e == null || typeof e[Symbol.iterator] != `function` && typeof e[Symbol.asyncIterator] != `function`);
	}
	function P(e) {
		if (e == null) return 0;
		if (D(e)) {
			let t = e._readableState;
			return t && t.objectMode === !1 && t.ended === !0 && Number.isFinite(t.length) ? t.length : null;
		}
		return O(e) ? e.size == null ? null : e.size : z(e) ? e.byteLength : null;
	}
	function F(e) {
		return e && !!(e.destroyed || e[l] || m.isDestroyed?.(e));
	}
	function I(e, t) {
		e != null && D(e) && !F(e) && (typeof e.destroy == `function` ? (Object.getPrototypeOf(e).constructor === p && (e.socket = null), e.destroy(t)) : t && queueMicrotask(() => {
			e.emit(`error`, t);
		}), e.destroyed !== !0 && (e[l] = !0));
	}
	let L = /timeout=(\d+)/;
	function R(e) {
		return typeof e == `string` ? x[e] ?? e.toLowerCase() : S.lookup(e) ?? e.toString(`latin1`).toLowerCase();
	}
	function z(e) {
		return e instanceof Uint8Array || Buffer.isBuffer(e);
	}
	function B(e) {
		return e && typeof e == `object` && typeof e.append == `function` && typeof e.delete == `function` && typeof e.get == `function` && typeof e.getAll == `function` && typeof e.has == `function` && typeof e.set == `function` && e[Symbol.toStringTag] === `FormData`;
	}
	let V = new Uint8Array([
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		1,
		0,
		1,
		1,
		1,
		1,
		1,
		0,
		0,
		1,
		1,
		0,
		1,
		1,
		0,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		0,
		0,
		0,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		0,
		1,
		0,
		1,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0,
		0
	]), H = /^[\^_`a-zA-Z\-0-9!#$%&'*+.|~]+$/, ee = /[^\t\x20-\x7e\x80-\xff]/, U = /^bytes (\d+)-(\d+)\/(\d+)?$/, W = process.platform === `win32` ? (e, t) => {
		if (!t.timeout) return E;
		let n = null, r = null, i = v.setFastTimeout(() => {
			n = setImmediate(() => {
				r = setImmediate(() => G(e.deref(), t));
			});
		}, t.timeout);
		return () => {
			v.clearFastTimeout(i), clearImmediate(n), clearImmediate(r);
		};
	} : (e, t) => {
		if (!t.timeout) return E;
		let n = null, r = v.setFastTimeout(() => {
			n = setImmediate(() => {
				G(e.deref(), t);
			});
		}, t.timeout);
		return () => {
			v.clearFastTimeout(r), clearImmediate(n);
		};
	};
	function G(e, t) {
		if (e == null) return;
		let n = `Connect Timeout Error`;
		Array.isArray(e.autoSelectFamilyAttemptedAddresses) ? n += ` (attempted addresses: ${e.autoSelectFamilyAttemptedAddresses.join(`, `)},` : n += ` (attempted address: ${t.hostname}:${t.port},`, n += ` timeout: ${t.timeout}ms)`, I(e, new b(n));
	}
	let K = Object.create(null);
	K.enumerable = !0;
	let te = {
		delete: `DELETE`,
		DELETE: `DELETE`,
		get: `GET`,
		GET: `GET`,
		head: `HEAD`,
		HEAD: `HEAD`,
		options: `OPTIONS`,
		OPTIONS: `OPTIONS`,
		post: `POST`,
		POST: `POST`,
		put: `PUT`,
		PUT: `PUT`
	}, q = {
		...te,
		patch: `patch`,
		PATCH: `PATCH`
	};
	Object.setPrototypeOf(te, null), Object.setPrototypeOf(q, null), t.exports = {
		kEnumerableProperty: K,
		isDisturbed: function(e) {
			return !!(e && (m.isDisturbed(e) || e[u]));
		},
		isBlobLike: O,
		parseOrigin: function(e) {
			if ((e = M(e)).pathname !== `/` || e.search || e.hash) throw new y(`invalid url`);
			return e;
		},
		parseURL: M,
		getServerName: function(e) {
			if (!e) return null;
			c(typeof e == `string`);
			let t = function(e) {
				if (e[0] === `[`) {
					let t = e.indexOf(`]`);
					return c(t !== -1), e.substring(1, t);
				}
				let t = e.indexOf(`:`);
				return t === -1 ? e : e.substring(0, t);
			}(e);
			return h.isIP(t) ? `` : t;
		},
		isStream: D,
		isIterable: N,
		hasSafeIterator: function(e) {
			let t = Object.getPrototypeOf(e);
			return Object.prototype.hasOwnProperty.call(e, Symbol.iterator) || t != null && t !== Object.prototype && typeof e[Symbol.iterator] == `function`;
		},
		isAsyncIterable: function(e) {
			return e != null && typeof e[Symbol.asyncIterator] == `function`;
		},
		isDestroyed: F,
		headerNameToString: R,
		bufferToLowerCasedHeaderName: function(e) {
			return S.lookup(e) ?? e.toString(`latin1`).toLowerCase();
		},
		addListener: function(e, t, n) {
			return (e[d] ??= []).push([t, n]), e.on(t, n), e;
		},
		removeAllListeners: function(e) {
			if (e[d] != null) {
				for (let [t, n] of e[d]) e.removeListener(t, n);
				e[d] = null;
			}
			return e;
		},
		errorRequest: function(e, t, n) {
			try {
				t.onError(n), c(t.aborted);
			} catch (t) {
				e.emit(`error`, t);
			}
		},
		parseRawHeaders: function(e) {
			let t = e.length, n = Array(t), r, i;
			for (let a = 0; a < t; a += 2) r = e[a], i = e[a + 1], typeof r != `string` && (r = r.toString()), typeof i != `string` && (i = i.toString(`latin1`)), n[a] = r, n[a + 1] = i;
			return n;
		},
		toRawHeaders: function(e) {
			let t = [];
			for (let [n, r] of Object.entries(e)) if (Array.isArray(r)) for (let e of r) t.push(Buffer.from(n, `latin1`), Buffer.from(`${e}`, `latin1`));
			else t.push(Buffer.from(n, `latin1`), Buffer.from(`${r}`, `latin1`));
			return t;
		},
		encodeRawHeaders: function(e) {
			if (!Array.isArray(e)) throw TypeError(`expected headers to be an array`);
			return e.map((e) => Buffer.from(e));
		},
		parseHeaders: function(e, t) {
			t === void 0 && (t = {});
			for (let n = 0; n < e.length; n += 2) {
				let r = R(e[n]), i = t[r];
				if (i !== void 0) {
					if (Object.hasOwn(t, r)) typeof i == `string` && (i = [i], t[r] = i), i.push(e[n + 1].toString(`latin1`));
					else {
						let i = typeof e[n + 1] == `string` ? e[n + 1] : Array.isArray(e[n + 1]) ? e[n + 1].map((e) => e.toString(`latin1`)) : e[n + 1].toString(`latin1`);
						r === `__proto__` ? Object.defineProperty(t, r, {
							value: i,
							enumerable: !0,
							configurable: !0,
							writable: !0
						}) : t[r] = i;
					}
				} else {
					let i = typeof e[n + 1] == `string` ? e[n + 1] : Array.isArray(e[n + 1]) ? e[n + 1].map((e) => e.toString(`latin1`)) : e[n + 1].toString(`latin1`);
					t[r] = i;
				}
			}
			return t;
		},
		parseKeepAliveTimeout: function(e) {
			let t = e.match(L);
			return t ? parseInt(t[1], 10) * 1e3 : null;
		},
		destroy: I,
		bodyLength: P,
		deepClone: function(e) {
			return JSON.parse(JSON.stringify(e));
		},
		ReadableStreamFrom: function(e) {
			let t;
			return new ReadableStream({
				start() {
					t = e[Symbol.asyncIterator]();
				},
				pull(e) {
					return t.next().then(({ done: t, value: n }) => {
						if (t) return queueMicrotask(() => {
							e.close(), e.byobRequest?.respond(0);
						});
						{
							let t = Buffer.isBuffer(n) ? n : Buffer.from(n);
							return t.byteLength ? e.enqueue(new Uint8Array(t)) : this.pull(e);
						}
					});
				},
				cancel() {
					return t.return();
				},
				type: `bytes`
			});
		},
		isBuffer: z,
		assertRequestHandler: function(e, t, n) {
			if (!e || typeof e != `object`) throw new y(`handler must be an object`);
			if (typeof e.onRequestStart != `function`) {
				if (typeof e.onConnect != `function`) throw new y(`invalid onConnect method`);
				if (typeof e.onError != `function`) throw new y(`invalid onError method`);
				if (typeof e.onBodySent != `function` && e.onBodySent !== void 0) throw new y(`invalid onBodySent method`);
				if (n || t === `CONNECT`) {
					if (typeof e.onUpgrade != `function`) throw new y(`invalid onUpgrade method`);
				} else {
					if (typeof e.onHeaders != `function`) throw new y(`invalid onHeaders method`);
					if (typeof e.onData != `function`) throw new y(`invalid onData method`);
					if (typeof e.onComplete != `function`) throw new y(`invalid onComplete method`);
				}
			}
		},
		getSocketInfo: function(e) {
			return {
				localAddress: e.localAddress,
				localPort: e.localPort,
				remoteAddress: e.remoteAddress,
				remotePort: e.remotePort,
				remoteFamily: e.remoteFamily,
				timeout: e.timeout,
				bytesWritten: e.bytesWritten,
				bytesRead: e.bytesRead
			};
		},
		isFormDataLike: B,
		pathHasQueryOrFragment: k,
		serializePathWithQuery: function(e, t) {
			if (k(e)) throw Error(`Query params cannot be passed when url already contains "?" or "#".`);
			let n = g(t);
			return n && (e += `?` + n), e;
		},
		addAbortListener: function(e, t) {
			return `addEventListener` in e ? (e.addEventListener(`abort`, t, { once: !0 }), () => e.removeEventListener(`abort`, t)) : (e.once(`abort`, t), () => e.removeListener(`abort`, t));
		},
		isValidHTTPToken: function(e) {
			if (e.length >= 12) return H.test(e);
			if (e.length === 0) return !1;
			for (let t = 0; t < e.length; t++) if (V[e.charCodeAt(t)] !== 1) return !1;
			return !0;
		},
		isValidHeaderValue: function(e) {
			return !ee.test(e);
		},
		isTokenCharCode: function(e) {
			return V[e] === 1;
		},
		parseRangeHeader: function(e) {
			if (e == null || e === ``) return {
				start: 0,
				end: null,
				size: null
			};
			let t = e ? e.match(U) : null;
			return t ? {
				start: parseInt(t[1]),
				end: t[2] ? parseInt(t[2]) : null,
				size: t[3] ? parseInt(t[3]) : null
			} : null;
		},
		normalizedMethodRecordsBase: te,
		normalizedMethodRecords: q,
		isValidPort: A,
		isHttpOrHttpsPrefixed: j,
		nodeMajor: C,
		nodeMinor: w,
		safeHTTPMethods: Object.freeze([
			`GET`,
			`HEAD`,
			`OPTIONS`,
			`TRACE`
		]),
		wrapRequestBody: function(e) {
			return D(e) ? (P(e) === 0 && e.on(`data`, function() {
				c(!1);
			}), typeof e.readableDidRead != `boolean` && (e[u] = !1, _.prototype.on.call(e, `data`, function() {
				this[u] = !0;
			})), e) : e && typeof e.pipeTo == `function` ? new T(e) : e && B(e) ? e : e && typeof e != `string` && !ArrayBuffer.isView(e) && N(e) ? new T(e) : e;
		},
		setupConnectTimeout: W,
		getProtocolFromUrlString: function(e) {
			if (e[0] === `h` && e[1] === `t` && e[2] === `t` && e[3] === `p`) switch (e[4]) {
				case `:`: return `http:`;
				case `s`: if (e[5] === `:`) return `https:`;
			}
			return e.slice(0, e.indexOf(`:`) + 1);
		}
	};
})), l = /* @__PURE__ */ c$2(((e, t) => {
	let { kConnected: n, kPending: i, kRunning: a, kSize: o, kFree: s, kQueued: c } = r();
	t.exports = {
		ClientStats: class {
			constructor(e) {
				this.connected = e[n], this.pending = e[i], this.running = e[a], this.size = e[o];
			}
		},
		PoolStats: class {
			constructor(e) {
				this.connected = e[n], this.free = e[s], this.pending = e[i], this.queued = e[c], this.running = e[a], this.size = e[o];
			}
		}
	};
})), u = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:diagnostics_channel`), i = (/* @__PURE__ */ n())(`node:util`), a = i.debuglog(`undici`), o = i.debuglog(`fetch`), s = i.debuglog(`websocket`), c = {
		beforeConnect: r.channel(`undici:client:beforeConnect`),
		connected: r.channel(`undici:client:connected`),
		connectError: r.channel(`undici:client:connectError`),
		sendHeaders: r.channel(`undici:client:sendHeaders`),
		create: r.channel(`undici:request:create`),
		bodySent: r.channel(`undici:request:bodySent`),
		bodyChunkSent: r.channel(`undici:request:bodyChunkSent`),
		bodyChunkReceived: r.channel(`undici:request:bodyChunkReceived`),
		headers: r.channel(`undici:request:headers`),
		trailers: r.channel(`undici:request:trailers`),
		error: r.channel(`undici:request:error`),
		open: r.channel(`undici:websocket:open`),
		close: r.channel(`undici:websocket:close`),
		socketError: r.channel(`undici:websocket:socket_error`),
		ping: r.channel(`undici:websocket:ping`),
		pong: r.channel(`undici:websocket:pong`),
		proxyConnected: r.channel(`undici:proxy:connected`)
	}, l = !1;
	function u(e = a) {
		l || (c.beforeConnect.hasSubscribers || c.connected.hasSubscribers || c.connectError.hasSubscribers || c.sendHeaders.hasSubscribers ? l = !0 : (l = !0, r.subscribe(`undici:client:beforeConnect`, (t) => {
			let { connectParams: { version: n, protocol: r, port: i, host: a } } = t;
			e(`connecting to %s%s using %s%s`, a, i ? `:${i}` : ``, r, n);
		}), r.subscribe(`undici:client:connected`, (t) => {
			let { connectParams: { version: n, protocol: r, port: i, host: a } } = t;
			e(`connected to %s%s using %s%s`, a, i ? `:${i}` : ``, r, n);
		}), r.subscribe(`undici:client:connectError`, (t) => {
			let { connectParams: { version: n, protocol: r, port: i, host: a }, error: o } = t;
			e(`connection to %s%s using %s%s errored - %s`, a, i ? `:${i}` : ``, r, n, o.message);
		}), r.subscribe(`undici:client:sendHeaders`, (t) => {
			let { request: { method: n, path: r, origin: i } } = t;
			e(`sending request to %s %s%s`, n, i, r);
		})));
	}
	let d = !1, f = !1;
	(a.enabled || o.enabled) && (u(o.enabled ? o : a), function(e = a) {
		d || (c.headers.hasSubscribers || c.trailers.hasSubscribers || c.error.hasSubscribers ? d = !0 : (d = !0, r.subscribe(`undici:request:headers`, (t) => {
			let { request: { method: n, path: r, origin: i }, response: { statusCode: a } } = t;
			e(`received response to %s %s%s - HTTP %d`, n, i, r, a);
		}), r.subscribe(`undici:request:trailers`, (t) => {
			let { request: { method: n, path: r, origin: i } } = t;
			e(`trailers received from %s %s%s`, n, i, r);
		}), r.subscribe(`undici:request:error`, (t) => {
			let { request: { method: n, path: r, origin: i }, error: a } = t;
			e(`request to %s %s%s errored - %s`, n, i, r, a.message);
		})));
	}(o.enabled ? o : a)), s.enabled && (u(a.enabled ? a : s), function(e = s) {
		f || (c.open.hasSubscribers || c.close.hasSubscribers || c.socketError.hasSubscribers || c.ping.hasSubscribers || c.pong.hasSubscribers ? f = !0 : (f = !0, r.subscribe(`undici:websocket:open`, (t) => {
			if (t.address != null) {
				let { address: n, port: r } = t.address;
				e(`connection opened %s%s`, n, r ? `:${r}` : ``);
			} else e(`connection opened`);
		}), r.subscribe(`undici:websocket:close`, (t) => {
			let { websocket: n, code: r, reason: i } = t;
			e(`closed connection to %s - %s %s`, n.url, r, i);
		}), r.subscribe(`undici:websocket:socket_error`, (t) => {
			e(`connection errored - %s`, t.message);
		}), r.subscribe(`undici:websocket:ping`, (t) => {
			e(`ping received`);
		}), r.subscribe(`undici:websocket:pong`, (t) => {
			e(`pong received`);
		})));
	}(s)), t.exports = { channels: c };
})), d = /* @__PURE__ */ c$2(((e, t) => {
	let { InvalidArgumentError: r, NotSupportedError: i } = a(), s = (/* @__PURE__ */ n())(`node:assert`), { isValidHTTPToken: l, isValidHeaderValue: d, isStream: f, destroy: p, isBuffer: m, isFormDataLike: h, isIterable: g, hasSafeIterator: _, isBlobLike: v, serializePathWithQuery: y, assertRequestHandler: b, getServerName: x, normalizedMethodRecords: S, getProtocolFromUrlString: C } = c(), { channels: w } = u(), { headerNameLowerCasedRecord: T } = o(), E = /[^\u0021-\u00ff]/, D = Symbol(`handler`);
	function O(e, t, n) {
		if (n && typeof n == `object` && !Array.isArray(n)) throw new r(`invalid ${t} header`);
		if (n === void 0) return;
		let a = T[t];
		if (a === void 0 && (a = t.toLowerCase(), T[a] === void 0 && !l(a))) throw new r(`invalid header key`);
		if (Array.isArray(n)) {
			let e = [];
			for (let i = 0; i < n.length; i++) if (typeof n[i] == `string`) {
				if (!d(n[i])) throw new r(`invalid ${t} header`);
				e.push(n[i]);
			} else if (n[i] === null) e.push(``);
			else if (typeof n[i] == `object`) throw new r(`invalid ${t} header`);
			else {
				let a = `${n[i]}`;
				if (!d(a)) throw new r(`invalid ${t} header`);
				e.push(a);
			}
			n = e;
		} else if (typeof n == `string`) {
			if (!d(n)) throw new r(`invalid ${t} header`);
		} else if (n === null) n = ``;
		else if (n = `${n}`, !d(n)) throw new r(`invalid ${t} header`);
		if (a === `host`) {
			if (e.host !== null) throw new r(`duplicate host header`);
			if (typeof n != `string`) throw new r(`invalid host header`);
			e.host = n;
		} else if (a === `content-length`) {
			if (e.contentLength !== null) throw new r(`duplicate content-length header`);
			if (!function(e) {
				if (typeof e != `string` || e.length === 0) return !1;
				for (let t = 0; t < e.length; t++) {
					let n = e.charCodeAt(t);
					if (n < 48 || n > 57) return !1;
				}
				return !0;
			}(n)) throw new r(`invalid content-length header`);
			e.contentLength = parseInt(n, 10);
		} else if (e.contentType === null && a === `content-type`) e.contentType = n, e.headers.push(t, n);
		else if (a === `transfer-encoding` || a === `keep-alive` || a === `upgrade`) throw new r(`invalid ${a} header`);
		else if (a === `connection`) {
			let t = typeof n == `string` ? n : null;
			if (t === null) throw new r(`invalid connection header`);
			for (let n of t.toLowerCase().split(`,`)) {
				let t = n.trim();
				if (!l(t)) throw new r(`invalid connection header`);
				t === `close` && (e.reset = !0);
			}
		} else if (a === `expect`) throw new i(`expect header not supported`);
		else e.headers.push(t, n);
	}
	t.exports = class {
		constructor(e, { path: t, method: n, body: i, headers: a, query: o, idempotent: s, blocking: c, upgrade: u, headersTimeout: T, bodyTimeout: k, reset: A, expectContinue: j, servername: M, throwOnError: N, maxRedirections: P, typeOfService: F }, I) {
			if (typeof t != `string`) throw new r(`path must be a string`);
			if (t[0] !== `/` && !(t.startsWith(`http://`) || t.startsWith(`https://`)) && n !== `CONNECT`) throw new r(`path must be an absolute URL or start with a slash`);
			if (E.test(t)) throw new r(`invalid request path`);
			if (typeof n != `string`) throw new r(`method must be a string`);
			if (S[n] === void 0 && !l(n)) throw new r(`invalid request method`);
			if (u && typeof u != `string`) throw new r(`upgrade must be a string`);
			if (u && !d(u)) throw new r(`invalid upgrade header`);
			if (T != null && (!Number.isFinite(T) || T < 0)) throw new r(`invalid headersTimeout`);
			if (k != null && (!Number.isFinite(k) || k < 0)) throw new r(`invalid bodyTimeout`);
			if (A != null && typeof A != `boolean`) throw new r(`invalid reset`);
			if (j != null && typeof j != `boolean`) throw new r(`invalid expectContinue`);
			if (N != null) throw new r(`invalid throwOnError`);
			if (P != null && P !== 0) throw new r(`maxRedirections is not supported, use the redirect interceptor`);
			if (F != null && (!Number.isInteger(F) || F < 0 || F > 255)) throw new r(`typeOfService must be an integer between 0 and 255`);
			if (this.headersTimeout = T, this.bodyTimeout = k, this.method = n, this.typeOfService = F, this.abort = null, i == null) this.body = null;
			else if (f(i)) {
				this.body = i;
				let e = this.body._readableState;
				e && e.autoDestroy || (this.endHandler = function() {
					p(this);
				}, this.body.on(`end`, this.endHandler)), this.errorHandler = (e) => {
					this.abort ? this.abort(e) : this.error = e;
				}, this.body.on(`error`, this.errorHandler);
			} else if (m(i)) this.body = i.byteLength ? i : null;
			else if (ArrayBuffer.isView(i)) this.body = i.buffer.byteLength ? Buffer.from(i.buffer, i.byteOffset, i.byteLength) : null;
			else if (i instanceof ArrayBuffer) this.body = i.byteLength ? Buffer.from(i) : null;
			else if (typeof i == `string`) this.body = i.length ? Buffer.from(i) : null;
			else if (h(i) || g(i) || v(i)) this.body = i;
			else throw new r(`body must be a string, a Buffer, a Readable stream, an iterable, or an async iterable`);
			if (this.completed = !1, this.aborted = !1, this.upgrade = u || null, this.path = o ? y(t, o) : t, this.origin = e, this.protocol = C(e), this.idempotent = s ?? (n === `HEAD` || n === `GET`), this.blocking = c ?? this.method !== `HEAD`, this.reset = A ?? null, this.host = null, this.contentLength = null, this.contentType = null, this.headers = [], this.expectContinue = j ?? !1, Array.isArray(a)) {
				if (a.length % 2 != 0) throw new r(`headers array must be even`);
				for (let e = 0; e < a.length; e += 2) O(this, a[e], a[e + 1]);
			} else if (a && typeof a == `object`) {
				if (_(a)) for (let e of a) {
					if (!Array.isArray(e) || e.length !== 2) throw new r(`headers must be in key-value pair format`);
					O(this, e[0], e[1]);
				}
				else {
					let e = Object.keys(a);
					for (let t = 0; t < e.length; ++t) O(this, e[t], a[e[t]]);
				}
			} else if (a != null) throw new r(`headers must be an object or an array`);
			b(I, n, u), this.servername = M || x(this.host) || null, this[D] = I, w.create.hasSubscribers && w.create.publish({ request: this });
		}
		onBodySent(e) {
			if (w.bodyChunkSent.hasSubscribers && w.bodyChunkSent.publish({
				request: this,
				chunk: e
			}), this[D].onBodySent) try {
				return this[D].onBodySent(e);
			} catch (e) {
				this.abort(e);
			}
		}
		onRequestSent() {
			if (w.bodySent.hasSubscribers && w.bodySent.publish({ request: this }), this[D].onRequestSent) try {
				return this[D].onRequestSent();
			} catch (e) {
				this.abort(e);
			}
		}
		onConnect(e) {
			if (s(!this.aborted), s(!this.completed), this.error) e(this.error);
			else return this.abort = e, this[D].onConnect(e);
		}
		onResponseStarted() {
			return this[D].onResponseStarted?.();
		}
		onHeaders(e, t, n, r) {
			s(!this.aborted), s(!this.completed), w.headers.hasSubscribers && w.headers.publish({
				request: this,
				response: {
					statusCode: e,
					headers: t,
					statusText: r
				}
			});
			try {
				return this[D].onHeaders(e, t, n, r);
			} catch (e) {
				this.abort(e);
			}
		}
		onData(e) {
			s(!this.aborted), s(!this.completed), w.bodyChunkReceived.hasSubscribers && w.bodyChunkReceived.publish({
				request: this,
				chunk: e
			});
			try {
				return this[D].onData(e);
			} catch (e) {
				return this.abort(e), !1;
			}
		}
		onUpgrade(e, t, n, r = ``) {
			this.onFinally(), s(!this.aborted), s(!this.completed), w.headers.hasSubscribers && w.headers.publish({
				request: this,
				response: {
					statusCode: e,
					headers: t,
					statusText: r
				}
			});
			let i = this[D].onUpgrade(e, t, n);
			return this.aborted || (this.completed = !0, w.trailers.hasSubscribers && w.trailers.publish({
				request: this,
				trailers: []
			})), i;
		}
		onComplete(e) {
			this.onFinally(), s(!this.aborted), s(!this.completed), this.completed = !0, w.trailers.hasSubscribers && w.trailers.publish({
				request: this,
				trailers: e
			});
			try {
				return this[D].onComplete(e);
			} catch (e) {
				this.onError(e);
			}
		}
		onError(e) {
			if (this.onFinally(), w.error.hasSubscribers && w.error.publish({
				request: this,
				error: e
			}), !this.aborted) return this.aborted = !0, this[D].onError(e);
		}
		onFinally() {
			this.errorHandler &&= (this.body.off(`error`, this.errorHandler), null), this.endHandler &&= (this.body.off(`end`, this.endHandler), null);
		}
		addHeader(e, t) {
			return O(this, e, t), this;
		}
	};
})), f = /* @__PURE__ */ c$2(((e, t) => {
	let { InvalidArgumentError: n } = a();
	t.exports = class e {
		#e;
		constructor(e) {
			this.#e = e;
		}
		static wrap(t) {
			return t.onRequestStart ? t : new e(t);
		}
		onConnect(e, t) {
			return this.#e.onConnect?.(e, t);
		}
		onResponseStarted() {
			return this.#e.onResponseStarted?.();
		}
		onHeaders(e, t, n, r) {
			return this.#e.onHeaders?.(e, t, n, r);
		}
		onUpgrade(e, t, n) {
			return this.#e.onUpgrade?.(e, t, n);
		}
		onData(e) {
			return this.#e.onData?.(e);
		}
		onComplete(e) {
			return this.#e.onComplete?.(e);
		}
		onError(e) {
			if (!this.#e.onError) throw e;
			return this.#e.onError?.(e);
		}
		onRequestStart(e, t) {
			this.#e.onConnect?.((t) => e.abort(t), t);
		}
		onRequestUpgrade(e, t, n, i) {
			let a = [];
			for (let [e, t] of Object.entries(n)) a.push(Buffer.from(e, `latin1`), r(t));
			this.#e.onUpgrade?.(t, a, i);
		}
		onResponseStart(e, t, n, i) {
			let a = [];
			for (let [e, t] of Object.entries(n)) a.push(Buffer.from(e, `latin1`), r(t));
			this.#e.onHeaders?.(t, a, () => e.resume(), i) === !1 && e.pause();
		}
		onResponseData(e, t) {
			this.#e.onData?.(t) === !1 && e.pause();
		}
		onResponseEnd(e, t) {
			let n = [];
			for (let [e, i] of Object.entries(t)) n.push(Buffer.from(e, `latin1`), r(i));
			this.#e.onComplete?.(n);
		}
		onResponseError(e, t) {
			if (!this.#e.onError) throw new n(`invalid onError method`);
			this.#e.onError?.(t);
		}
	};
	function r(e) {
		return Array.isArray(e) ? e.map((e) => Buffer.from(e, `latin1`)) : Buffer.from(e, `latin1`);
	}
})), p = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:events`), o = f(), { InvalidArgumentError: s } = a(), { kInterceptorKind: c } = r(), l = (e) => (t, n) => e(t, o.wrap(n));
	t.exports = class extends i {
		dispatch() {
			throw Error(`not implemented`);
		}
		close() {
			throw Error(`not implemented`);
		}
		destroy() {
			throw Error(`not implemented`);
		}
		compose(...e) {
			let t = Array.isArray(e[0]) ? e[0] : e, n = this.dispatch.bind(this), r = [];
			for (let e of t) if (e != null) {
				if (typeof e != `function`) throw TypeError(`invalid interceptor, expected function received ${typeof e}`);
				if (e[c] != null && r.push(e[c]), n = e(n), (n = l(n)) == null || typeof n != `function` || n.length !== 2) throw TypeError(`invalid interceptor`);
			}
			let i = r.indexOf(`cache`), a = r.indexOf(`redirect`);
			if (i !== -1 && a !== -1 && i < a) throw new s(`the cache interceptor must be composed after the redirect interceptor; composing the cache before the redirect disables the cache's cross-origin and credential redirect guards (GHSA-75VM-9G8F-99J4, GHSA-MQG3-3V4R-CM32, GHSA-4W7W-5XRC-9H26, GHSA-7XG3-FPHP-28HG)`);
			return new Proxy(this, { get: (e, t) => t === `dispatch` ? n : e[t] });
		}
	};
})), m = /* @__PURE__ */ c$2(((e, t) => {
	let { parseHeaders: n } = c(), { InvalidArgumentError: r } = a(), i = Symbol(`resume`);
	var o = class {
		#e = !1;
		#t = null;
		#n = !1;
		#r;
		[i] = null;
		rawHeaders = null;
		rawTrailers = null;
		constructor(e) {
			this.#r = e;
		}
		pause() {
			this.#e = !0;
		}
		resume() {
			this.#e && (this.#e = !1, this[i]?.());
		}
		abort(e) {
			this.#n || (this.#n = !0, this.#t = e, this.#r(e));
		}
		get aborted() {
			return this.#n;
		}
		get reason() {
			return this.#t;
		}
		get paused() {
			return this.#e;
		}
	};
	t.exports = class e {
		#e;
		#t;
		constructor(e) {
			this.#e = e;
		}
		static unwrap(t) {
			return t.onRequestStart ? new e(t) : t;
		}
		onConnect(e, t) {
			this.#t = new o(e), this.#e.onRequestStart?.(this.#t, t);
		}
		onResponseStarted() {
			return this.#e.onResponseStarted?.();
		}
		onUpgrade(e, t, r) {
			this.#t.rawHeaders = t, this.#e.onRequestUpgrade?.(this.#t, e, n(t), r);
		}
		onHeaders(e, t, r, a) {
			return this.#t[i] = r, this.#t.rawHeaders = t, this.#e.onResponseStart?.(this.#t, e, n(t), a), !this.#t.paused;
		}
		onData(e) {
			return this.#e.onResponseData?.(this.#t, e), !this.#t.paused;
		}
		onComplete(e) {
			this.#t.rawTrailers = e, this.#e.onResponseEnd?.(this.#t, n(e));
		}
		onError(e) {
			if (!this.#e.onResponseError) throw new r(`invalid onError method`);
			this.#e.onResponseError?.(this.#t, e);
		}
	};
})), h = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:buffer`), o = p(), s = m(), { ClientDestroyedError: c, ClientClosedError: l, InvalidArgumentError: u } = a(), { kDestroy: d, kClose: f, kClosed: h, kDestroyed: g, kDispatch: _ } = r(), v = Symbol(`onDestroyed`), y = Symbol(`onClosed`), b = Symbol(`webSocketOptions`), x = Symbol(`eventSourceOptions`);
	t.exports = class extends o {
		[g] = !1;
		[v] = null;
		[h] = !1;
		[y] = null;
		constructor(e) {
			super(), this[b] = e?.webSocket ?? {}, this[x] = e?.eventSource ?? {};
		}
		get webSocketOptions() {
			return {
				maxFragments: this[b].maxFragments ?? 131072,
				maxPayloadSize: this[b].maxPayloadSize ?? 0x8000000
			};
		}
		get eventSourceOptions() {
			return { maxEventSize: this[x].maxEventSize ?? i.kStringMaxLength };
		}
		get destroyed() {
			return this[g];
		}
		get closed() {
			return this[h];
		}
		close(e) {
			if (e === void 0) return new Promise((e, t) => {
				this.close((n, r) => n ? t(n) : e(r));
			});
			if (typeof e != `function`) throw new u(`invalid callback`);
			if (this[g]) {
				let t = new c();
				queueMicrotask(() => e(t, null));
				return;
			}
			if (this[h]) {
				this[y] ? this[y].push(e) : queueMicrotask(() => e(null, null));
				return;
			}
			this[h] = !0, this[y] ??= [], this[y].push(e);
			let t = () => {
				let e = this[y];
				this[y] = null;
				for (let t = 0; t < e.length; t++) e[t](null, null);
			};
			this[f]().then(() => this.destroy()).then(() => queueMicrotask(t));
		}
		destroy(e, t) {
			if (typeof e == `function` && (t = e, e = null), t === void 0) return new Promise((t, n) => {
				this.destroy(e, (e, r) => e ? n(e) : t(r));
			});
			if (typeof t != `function`) throw new u(`invalid callback`);
			if (this[g]) {
				this[v] ? this[v].push(t) : queueMicrotask(() => t(null, null));
				return;
			}
			e ||= new c(), this[g] = !0, this[v] ??= [], this[v].push(t);
			let n = () => {
				let e = this[v];
				this[v] = null;
				for (let t = 0; t < e.length; t++) e[t](null, null);
			};
			this[d](e).then(() => queueMicrotask(n));
		}
		dispatch(e, t) {
			if (!t || typeof t != `object`) throw new u(`handler must be an object`);
			t = s.unwrap(t);
			try {
				if (!e || typeof e != `object`) throw new u(`opts must be an object.`);
				if (this[g] || this[v]) throw new c();
				if (this[h]) throw new l();
				return this[_](e, t);
			} catch (e) {
				if (typeof t.onError != `function`) throw e;
				return t.onError(e), !1;
			}
		}
	};
})), g = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:net`), i = (/* @__PURE__ */ n())(`node:assert`), o = c(), { InvalidArgumentError: s } = a(), l, u = class {
		constructor(e) {
			this._maxCachedSessions = e, this._sessionCache = /* @__PURE__ */ new Map(), this._sessionRegistry = new FinalizationRegistry((e) => {
				if (this._sessionCache.size < this._maxCachedSessions) return;
				let t = this._sessionCache.get(e);
				t !== void 0 && t.deref() === void 0 && this._sessionCache.delete(e);
			});
		}
		get(e) {
			let t = this._sessionCache.get(e);
			return t ? t.deref() : null;
		}
		set(e, t) {
			if (this._maxCachedSessions !== 0) {
				if (this._sessionCache.has(e)) this._sessionCache.delete(e);
				else if (this._sessionCache.size >= this._maxCachedSessions) {
					let e = !1;
					for (let [t, n] of this._sessionCache) if (n.deref() === void 0) {
						this._sessionCache.delete(t), e = !0;
						break;
					}
					if (!e) {
						let e = this._sessionCache.keys().next();
						e.done || this._sessionCache.delete(e.value);
					}
				}
				this._sessionCache.set(e, new WeakRef(t)), this._sessionRegistry.register(t, e);
			}
		}
	};
	t.exports = function({ allowH2: e, useH2c: t, maxCachedSessions: a, socketPath: c, timeout: d, session: f, ...p }) {
		if (a != null && (!Number.isInteger(a) || a < 0)) throw new s(`maxCachedSessions must be a positive integer or zero`);
		let m = {
			path: c,
			...p
		}, h = new u(a ?? 100);
		return d ??= 1e4, e ??= !1, function({ hostname: a, host: s, protocol: c, port: u, servername: p, localAddress: g, httpSocket: _ }, v) {
			let y;
			if (c === `https:`) {
				l ||= (/* @__PURE__ */ n())(`node:tls`), p = p || m.servername || o.getServerName(s) || null;
				let t = p || a;
				i(t);
				let r = f || h.get(t) || null;
				u ||= 443, (y = l.connect({
					highWaterMark: 16384,
					...m,
					servername: p,
					session: r,
					localAddress: g,
					ALPNProtocols: e ? [`http/1.1`, `h2`] : [`http/1.1`],
					socket: _,
					port: u,
					host: a
				})).on(`session`, function(e) {
					h.set(t, e);
				});
			} else i(!_, `httpSocket can only be sent on TLS update`), u ||= 80, y = r.connect({
				highWaterMark: 65536,
				...m,
				localAddress: g,
				port: u,
				host: a
			}), t === !0 && (y.alpnProtocol = `h2`);
			if (m.keepAlive == null || m.keepAlive) {
				let e = m.keepAliveInitialDelay === void 0 ? 6e4 : m.keepAliveInitialDelay;
				y.setKeepAlive(!0, e);
			}
			let b = o.setupConnectTimeout(new WeakRef(y), {
				timeout: d,
				hostname: a,
				port: u
			});
			return y.setNoDelay(!0).once(c === `https:` ? `secureConnect` : `connect`, function() {
				if (queueMicrotask(b), v) {
					let e = v;
					v = null, e(null, this);
				}
			}).on(`error`, function(e) {
				if (queueMicrotask(b), v) {
					let t = v;
					v = null, t(e);
				}
			}), y;
		};
	};
})), _ = /* @__PURE__ */ c$2(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.enumToMap = function(e, t = [], n = []) {
		let r = (t?.length ?? 0) === 0, i = (n?.length ?? 0) === 0;
		return Object.fromEntries(Object.entries(e).filter(([, e]) => typeof e == `number` && (r || t.includes(e)) && (i || !n.includes(e))));
	};
})), v = /* @__PURE__ */ c$2(((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.SPECIAL_HEADERS = e.MINOR = e.MAJOR = e.HTAB_SP_VCHAR_OBS_TEXT = e.QUOTED_STRING = e.CONNECTION_TOKEN_CHARS = e.HEADER_CHARS = e.TOKEN = e.HEX = e.URL_CHAR = e.USERINFO_CHARS = e.MARK = e.ALPHANUM = e.NUM = e.HEX_MAP = e.NUM_MAP = e.ALPHA = e.STATUSES_HTTP = e.H_METHOD_MAP = e.METHOD_MAP = e.METHODS_RTSP = e.METHODS_ICE = e.METHODS_HTTP = e.HEADER_STATE = e.FINISH = e.STATUSES = e.METHODS = e.LENIENT_FLAGS = e.FLAGS = e.TYPE = e.ERROR = void 0;
	let t = _();
	e.ERROR = {
		OK: 0,
		INTERNAL: 1,
		STRICT: 2,
		CR_EXPECTED: 25,
		LF_EXPECTED: 3,
		UNEXPECTED_CONTENT_LENGTH: 4,
		UNEXPECTED_SPACE: 30,
		CLOSED_CONNECTION: 5,
		INVALID_METHOD: 6,
		INVALID_URL: 7,
		INVALID_CONSTANT: 8,
		INVALID_VERSION: 9,
		INVALID_HEADER_TOKEN: 10,
		INVALID_CONTENT_LENGTH: 11,
		INVALID_CHUNK_SIZE: 12,
		INVALID_STATUS: 13,
		INVALID_EOF_STATE: 14,
		INVALID_TRANSFER_ENCODING: 15,
		CB_MESSAGE_BEGIN: 16,
		CB_HEADERS_COMPLETE: 17,
		CB_MESSAGE_COMPLETE: 18,
		CB_CHUNK_HEADER: 19,
		CB_CHUNK_COMPLETE: 20,
		PAUSED: 21,
		PAUSED_UPGRADE: 22,
		PAUSED_H2_UPGRADE: 23,
		USER: 24,
		CB_URL_COMPLETE: 26,
		CB_STATUS_COMPLETE: 27,
		CB_METHOD_COMPLETE: 32,
		CB_VERSION_COMPLETE: 33,
		CB_HEADER_FIELD_COMPLETE: 28,
		CB_HEADER_VALUE_COMPLETE: 29,
		CB_CHUNK_EXTENSION_NAME_COMPLETE: 34,
		CB_CHUNK_EXTENSION_VALUE_COMPLETE: 35,
		CB_RESET: 31,
		CB_PROTOCOL_COMPLETE: 38
	}, e.TYPE = {
		BOTH: 0,
		REQUEST: 1,
		RESPONSE: 2
	}, e.FLAGS = {
		CONNECTION_KEEP_ALIVE: 1,
		CONNECTION_CLOSE: 2,
		CONNECTION_UPGRADE: 4,
		CHUNKED: 8,
		UPGRADE: 16,
		CONTENT_LENGTH: 32,
		SKIPBODY: 64,
		TRAILING: 128,
		TRANSFER_ENCODING: 512
	}, e.LENIENT_FLAGS = {
		HEADERS: 1,
		CHUNKED_LENGTH: 2,
		KEEP_ALIVE: 4,
		TRANSFER_ENCODING: 8,
		VERSION: 16,
		DATA_AFTER_CLOSE: 32,
		OPTIONAL_LF_AFTER_CR: 64,
		OPTIONAL_CRLF_AFTER_CHUNK: 128,
		OPTIONAL_CR_BEFORE_LF: 256,
		SPACES_AFTER_CHUNK_SIZE: 512
	}, e.METHODS = {
		DELETE: 0,
		GET: 1,
		HEAD: 2,
		POST: 3,
		PUT: 4,
		CONNECT: 5,
		OPTIONS: 6,
		TRACE: 7,
		COPY: 8,
		LOCK: 9,
		MKCOL: 10,
		MOVE: 11,
		PROPFIND: 12,
		PROPPATCH: 13,
		SEARCH: 14,
		UNLOCK: 15,
		BIND: 16,
		REBIND: 17,
		UNBIND: 18,
		ACL: 19,
		REPORT: 20,
		MKACTIVITY: 21,
		CHECKOUT: 22,
		MERGE: 23,
		"M-SEARCH": 24,
		NOTIFY: 25,
		SUBSCRIBE: 26,
		UNSUBSCRIBE: 27,
		PATCH: 28,
		PURGE: 29,
		MKCALENDAR: 30,
		LINK: 31,
		UNLINK: 32,
		SOURCE: 33,
		PRI: 34,
		DESCRIBE: 35,
		ANNOUNCE: 36,
		SETUP: 37,
		PLAY: 38,
		PAUSE: 39,
		TEARDOWN: 40,
		GET_PARAMETER: 41,
		SET_PARAMETER: 42,
		REDIRECT: 43,
		RECORD: 44,
		FLUSH: 45,
		QUERY: 46
	}, e.STATUSES = {
		CONTINUE: 100,
		SWITCHING_PROTOCOLS: 101,
		PROCESSING: 102,
		EARLY_HINTS: 103,
		RESPONSE_IS_STALE: 110,
		REVALIDATION_FAILED: 111,
		DISCONNECTED_OPERATION: 112,
		HEURISTIC_EXPIRATION: 113,
		MISCELLANEOUS_WARNING: 199,
		OK: 200,
		CREATED: 201,
		ACCEPTED: 202,
		NON_AUTHORITATIVE_INFORMATION: 203,
		NO_CONTENT: 204,
		RESET_CONTENT: 205,
		PARTIAL_CONTENT: 206,
		MULTI_STATUS: 207,
		ALREADY_REPORTED: 208,
		TRANSFORMATION_APPLIED: 214,
		IM_USED: 226,
		MISCELLANEOUS_PERSISTENT_WARNING: 299,
		MULTIPLE_CHOICES: 300,
		MOVED_PERMANENTLY: 301,
		FOUND: 302,
		SEE_OTHER: 303,
		NOT_MODIFIED: 304,
		USE_PROXY: 305,
		SWITCH_PROXY: 306,
		TEMPORARY_REDIRECT: 307,
		PERMANENT_REDIRECT: 308,
		BAD_REQUEST: 400,
		UNAUTHORIZED: 401,
		PAYMENT_REQUIRED: 402,
		FORBIDDEN: 403,
		NOT_FOUND: 404,
		METHOD_NOT_ALLOWED: 405,
		NOT_ACCEPTABLE: 406,
		PROXY_AUTHENTICATION_REQUIRED: 407,
		REQUEST_TIMEOUT: 408,
		CONFLICT: 409,
		GONE: 410,
		LENGTH_REQUIRED: 411,
		PRECONDITION_FAILED: 412,
		PAYLOAD_TOO_LARGE: 413,
		URI_TOO_LONG: 414,
		UNSUPPORTED_MEDIA_TYPE: 415,
		RANGE_NOT_SATISFIABLE: 416,
		EXPECTATION_FAILED: 417,
		IM_A_TEAPOT: 418,
		PAGE_EXPIRED: 419,
		ENHANCE_YOUR_CALM: 420,
		MISDIRECTED_REQUEST: 421,
		UNPROCESSABLE_ENTITY: 422,
		LOCKED: 423,
		FAILED_DEPENDENCY: 424,
		TOO_EARLY: 425,
		UPGRADE_REQUIRED: 426,
		PRECONDITION_REQUIRED: 428,
		TOO_MANY_REQUESTS: 429,
		REQUEST_HEADER_FIELDS_TOO_LARGE_UNOFFICIAL: 430,
		REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
		LOGIN_TIMEOUT: 440,
		NO_RESPONSE: 444,
		RETRY_WITH: 449,
		BLOCKED_BY_PARENTAL_CONTROL: 450,
		UNAVAILABLE_FOR_LEGAL_REASONS: 451,
		CLIENT_CLOSED_LOAD_BALANCED_REQUEST: 460,
		INVALID_X_FORWARDED_FOR: 463,
		REQUEST_HEADER_TOO_LARGE: 494,
		SSL_CERTIFICATE_ERROR: 495,
		SSL_CERTIFICATE_REQUIRED: 496,
		HTTP_REQUEST_SENT_TO_HTTPS_PORT: 497,
		INVALID_TOKEN: 498,
		CLIENT_CLOSED_REQUEST: 499,
		INTERNAL_SERVER_ERROR: 500,
		NOT_IMPLEMENTED: 501,
		BAD_GATEWAY: 502,
		SERVICE_UNAVAILABLE: 503,
		GATEWAY_TIMEOUT: 504,
		HTTP_VERSION_NOT_SUPPORTED: 505,
		VARIANT_ALSO_NEGOTIATES: 506,
		INSUFFICIENT_STORAGE: 507,
		LOOP_DETECTED: 508,
		BANDWIDTH_LIMIT_EXCEEDED: 509,
		NOT_EXTENDED: 510,
		NETWORK_AUTHENTICATION_REQUIRED: 511,
		WEB_SERVER_UNKNOWN_ERROR: 520,
		WEB_SERVER_IS_DOWN: 521,
		CONNECTION_TIMEOUT: 522,
		ORIGIN_IS_UNREACHABLE: 523,
		TIMEOUT_OCCURED: 524,
		SSL_HANDSHAKE_FAILED: 525,
		INVALID_SSL_CERTIFICATE: 526,
		RAILGUN_ERROR: 527,
		SITE_IS_OVERLOADED: 529,
		SITE_IS_FROZEN: 530,
		IDENTITY_PROVIDER_AUTHENTICATION_ERROR: 561,
		NETWORK_READ_TIMEOUT: 598,
		NETWORK_CONNECT_TIMEOUT: 599
	}, e.FINISH = {
		SAFE: 0,
		SAFE_WITH_CB: 1,
		UNSAFE: 2
	}, e.HEADER_STATE = {
		GENERAL: 0,
		CONNECTION: 1,
		CONTENT_LENGTH: 2,
		TRANSFER_ENCODING: 3,
		UPGRADE: 4,
		CONNECTION_KEEP_ALIVE: 5,
		CONNECTION_CLOSE: 6,
		CONNECTION_UPGRADE: 7,
		TRANSFER_ENCODING_CHUNKED: 8
	}, e.METHODS_HTTP = [
		e.METHODS.DELETE,
		e.METHODS.GET,
		e.METHODS.HEAD,
		e.METHODS.POST,
		e.METHODS.PUT,
		e.METHODS.CONNECT,
		e.METHODS.OPTIONS,
		e.METHODS.TRACE,
		e.METHODS.COPY,
		e.METHODS.LOCK,
		e.METHODS.MKCOL,
		e.METHODS.MOVE,
		e.METHODS.PROPFIND,
		e.METHODS.PROPPATCH,
		e.METHODS.SEARCH,
		e.METHODS.UNLOCK,
		e.METHODS.BIND,
		e.METHODS.REBIND,
		e.METHODS.UNBIND,
		e.METHODS.ACL,
		e.METHODS.REPORT,
		e.METHODS.MKACTIVITY,
		e.METHODS.CHECKOUT,
		e.METHODS.MERGE,
		e.METHODS[`M-SEARCH`],
		e.METHODS.NOTIFY,
		e.METHODS.SUBSCRIBE,
		e.METHODS.UNSUBSCRIBE,
		e.METHODS.PATCH,
		e.METHODS.PURGE,
		e.METHODS.MKCALENDAR,
		e.METHODS.LINK,
		e.METHODS.UNLINK,
		e.METHODS.PRI,
		e.METHODS.SOURCE,
		e.METHODS.QUERY
	], e.METHODS_ICE = [e.METHODS.SOURCE], e.METHODS_RTSP = [
		e.METHODS.OPTIONS,
		e.METHODS.DESCRIBE,
		e.METHODS.ANNOUNCE,
		e.METHODS.SETUP,
		e.METHODS.PLAY,
		e.METHODS.PAUSE,
		e.METHODS.TEARDOWN,
		e.METHODS.GET_PARAMETER,
		e.METHODS.SET_PARAMETER,
		e.METHODS.REDIRECT,
		e.METHODS.RECORD,
		e.METHODS.FLUSH,
		e.METHODS.GET,
		e.METHODS.POST
	], e.METHOD_MAP = (0, t.enumToMap)(e.METHODS), e.H_METHOD_MAP = Object.fromEntries(Object.entries(e.METHODS).filter(([e]) => e.startsWith(`H`))), e.STATUSES_HTTP = [
		e.STATUSES.CONTINUE,
		e.STATUSES.SWITCHING_PROTOCOLS,
		e.STATUSES.PROCESSING,
		e.STATUSES.EARLY_HINTS,
		e.STATUSES.RESPONSE_IS_STALE,
		e.STATUSES.REVALIDATION_FAILED,
		e.STATUSES.DISCONNECTED_OPERATION,
		e.STATUSES.HEURISTIC_EXPIRATION,
		e.STATUSES.MISCELLANEOUS_WARNING,
		e.STATUSES.OK,
		e.STATUSES.CREATED,
		e.STATUSES.ACCEPTED,
		e.STATUSES.NON_AUTHORITATIVE_INFORMATION,
		e.STATUSES.NO_CONTENT,
		e.STATUSES.RESET_CONTENT,
		e.STATUSES.PARTIAL_CONTENT,
		e.STATUSES.MULTI_STATUS,
		e.STATUSES.ALREADY_REPORTED,
		e.STATUSES.TRANSFORMATION_APPLIED,
		e.STATUSES.IM_USED,
		e.STATUSES.MISCELLANEOUS_PERSISTENT_WARNING,
		e.STATUSES.MULTIPLE_CHOICES,
		e.STATUSES.MOVED_PERMANENTLY,
		e.STATUSES.FOUND,
		e.STATUSES.SEE_OTHER,
		e.STATUSES.NOT_MODIFIED,
		e.STATUSES.USE_PROXY,
		e.STATUSES.SWITCH_PROXY,
		e.STATUSES.TEMPORARY_REDIRECT,
		e.STATUSES.PERMANENT_REDIRECT,
		e.STATUSES.BAD_REQUEST,
		e.STATUSES.UNAUTHORIZED,
		e.STATUSES.PAYMENT_REQUIRED,
		e.STATUSES.FORBIDDEN,
		e.STATUSES.NOT_FOUND,
		e.STATUSES.METHOD_NOT_ALLOWED,
		e.STATUSES.NOT_ACCEPTABLE,
		e.STATUSES.PROXY_AUTHENTICATION_REQUIRED,
		e.STATUSES.REQUEST_TIMEOUT,
		e.STATUSES.CONFLICT,
		e.STATUSES.GONE,
		e.STATUSES.LENGTH_REQUIRED,
		e.STATUSES.PRECONDITION_FAILED,
		e.STATUSES.PAYLOAD_TOO_LARGE,
		e.STATUSES.URI_TOO_LONG,
		e.STATUSES.UNSUPPORTED_MEDIA_TYPE,
		e.STATUSES.RANGE_NOT_SATISFIABLE,
		e.STATUSES.EXPECTATION_FAILED,
		e.STATUSES.IM_A_TEAPOT,
		e.STATUSES.PAGE_EXPIRED,
		e.STATUSES.ENHANCE_YOUR_CALM,
		e.STATUSES.MISDIRECTED_REQUEST,
		e.STATUSES.UNPROCESSABLE_ENTITY,
		e.STATUSES.LOCKED,
		e.STATUSES.FAILED_DEPENDENCY,
		e.STATUSES.TOO_EARLY,
		e.STATUSES.UPGRADE_REQUIRED,
		e.STATUSES.PRECONDITION_REQUIRED,
		e.STATUSES.TOO_MANY_REQUESTS,
		e.STATUSES.REQUEST_HEADER_FIELDS_TOO_LARGE_UNOFFICIAL,
		e.STATUSES.REQUEST_HEADER_FIELDS_TOO_LARGE,
		e.STATUSES.LOGIN_TIMEOUT,
		e.STATUSES.NO_RESPONSE,
		e.STATUSES.RETRY_WITH,
		e.STATUSES.BLOCKED_BY_PARENTAL_CONTROL,
		e.STATUSES.UNAVAILABLE_FOR_LEGAL_REASONS,
		e.STATUSES.CLIENT_CLOSED_LOAD_BALANCED_REQUEST,
		e.STATUSES.INVALID_X_FORWARDED_FOR,
		e.STATUSES.REQUEST_HEADER_TOO_LARGE,
		e.STATUSES.SSL_CERTIFICATE_ERROR,
		e.STATUSES.SSL_CERTIFICATE_REQUIRED,
		e.STATUSES.HTTP_REQUEST_SENT_TO_HTTPS_PORT,
		e.STATUSES.INVALID_TOKEN,
		e.STATUSES.CLIENT_CLOSED_REQUEST,
		e.STATUSES.INTERNAL_SERVER_ERROR,
		e.STATUSES.NOT_IMPLEMENTED,
		e.STATUSES.BAD_GATEWAY,
		e.STATUSES.SERVICE_UNAVAILABLE,
		e.STATUSES.GATEWAY_TIMEOUT,
		e.STATUSES.HTTP_VERSION_NOT_SUPPORTED,
		e.STATUSES.VARIANT_ALSO_NEGOTIATES,
		e.STATUSES.INSUFFICIENT_STORAGE,
		e.STATUSES.LOOP_DETECTED,
		e.STATUSES.BANDWIDTH_LIMIT_EXCEEDED,
		e.STATUSES.NOT_EXTENDED,
		e.STATUSES.NETWORK_AUTHENTICATION_REQUIRED,
		e.STATUSES.WEB_SERVER_UNKNOWN_ERROR,
		e.STATUSES.WEB_SERVER_IS_DOWN,
		e.STATUSES.CONNECTION_TIMEOUT,
		e.STATUSES.ORIGIN_IS_UNREACHABLE,
		e.STATUSES.TIMEOUT_OCCURED,
		e.STATUSES.SSL_HANDSHAKE_FAILED,
		e.STATUSES.INVALID_SSL_CERTIFICATE,
		e.STATUSES.RAILGUN_ERROR,
		e.STATUSES.SITE_IS_OVERLOADED,
		e.STATUSES.SITE_IS_FROZEN,
		e.STATUSES.IDENTITY_PROVIDER_AUTHENTICATION_ERROR,
		e.STATUSES.NETWORK_READ_TIMEOUT,
		e.STATUSES.NETWORK_CONNECT_TIMEOUT
	], e.ALPHA = [];
	for (let t = 65; t <= 90; t++) e.ALPHA.push(String.fromCharCode(t)), e.ALPHA.push(String.fromCharCode(t + 32));
	e.NUM_MAP = {
		0: 0,
		1: 1,
		2: 2,
		3: 3,
		4: 4,
		5: 5,
		6: 6,
		7: 7,
		8: 8,
		9: 9
	}, e.HEX_MAP = {
		0: 0,
		1: 1,
		2: 2,
		3: 3,
		4: 4,
		5: 5,
		6: 6,
		7: 7,
		8: 8,
		9: 9,
		A: 10,
		B: 11,
		C: 12,
		D: 13,
		E: 14,
		F: 15,
		a: 10,
		b: 11,
		c: 12,
		d: 13,
		e: 14,
		f: 15
	}, e.NUM = [
		`0`,
		`1`,
		`2`,
		`3`,
		`4`,
		`5`,
		`6`,
		`7`,
		`8`,
		`9`
	], e.ALPHANUM = e.ALPHA.concat(e.NUM), e.MARK = [
		`-`,
		`_`,
		`.`,
		`!`,
		`~`,
		`*`,
		`'`,
		`(`,
		`)`
	], e.USERINFO_CHARS = e.ALPHANUM.concat(e.MARK).concat([
		`%`,
		`;`,
		`:`,
		`&`,
		`=`,
		`+`,
		`$`,
		`,`
	]), e.URL_CHAR = (/* @__PURE__ */ `!"$%&'()*+,-./:;<=>@[\\]^_\`{|}~`.split(``)).concat(e.ALPHANUM), e.HEX = e.NUM.concat([
		`a`,
		`b`,
		`c`,
		`d`,
		`e`,
		`f`,
		`A`,
		`B`,
		`C`,
		`D`,
		`E`,
		`F`
	]), e.TOKEN = [
		`!`,
		`#`,
		`$`,
		`%`,
		`&`,
		`'`,
		`*`,
		`+`,
		`-`,
		`.`,
		`^`,
		`_`,
		"`",
		`|`,
		`~`
	].concat(e.ALPHANUM), e.HEADER_CHARS = [`	`];
	for (let t = 32; t <= 255; t++) t !== 127 && e.HEADER_CHARS.push(t);
	e.CONNECTION_TOKEN_CHARS = e.HEADER_CHARS.filter((e) => e !== 44), e.QUOTED_STRING = [`	`, ` `];
	for (let t = 33; t <= 255; t++) t !== 34 && t !== 92 && e.QUOTED_STRING.push(t);
	e.HTAB_SP_VCHAR_OBS_TEXT = [`	`, ` `];
	for (let t = 33; t <= 126; t++) e.HTAB_SP_VCHAR_OBS_TEXT.push(t);
	for (let t = 128; t <= 255; t++) e.HTAB_SP_VCHAR_OBS_TEXT.push(t);
	e.MAJOR = e.NUM_MAP, e.MINOR = e.MAJOR, e.SPECIAL_HEADERS = {
		connection: e.HEADER_STATE.CONNECTION,
		"content-length": e.HEADER_STATE.CONTENT_LENGTH,
		"proxy-connection": e.HEADER_STATE.CONNECTION,
		"transfer-encoding": e.HEADER_STATE.TRANSFER_ENCODING,
		upgrade: e.HEADER_STATE.UPGRADE
	}, e.default = {
		ERROR: e.ERROR,
		TYPE: e.TYPE,
		FLAGS: e.FLAGS,
		LENIENT_FLAGS: e.LENIENT_FLAGS,
		METHODS: e.METHODS,
		STATUSES: e.STATUSES,
		FINISH: e.FINISH,
		HEADER_STATE: e.HEADER_STATE,
		ALPHA: e.ALPHA,
		NUM_MAP: e.NUM_MAP,
		HEX_MAP: e.HEX_MAP,
		NUM: e.NUM,
		ALPHANUM: e.ALPHANUM,
		MARK: e.MARK,
		USERINFO_CHARS: e.USERINFO_CHARS,
		URL_CHAR: e.URL_CHAR,
		HEX: e.HEX,
		TOKEN: e.TOKEN,
		HEADER_CHARS: e.HEADER_CHARS,
		CONNECTION_TOKEN_CHARS: e.CONNECTION_TOKEN_CHARS,
		QUOTED_STRING: e.QUOTED_STRING,
		HTAB_SP_VCHAR_OBS_TEXT: e.HTAB_SP_VCHAR_OBS_TEXT,
		MAJOR: e.MAJOR,
		MINOR: e.MINOR,
		SPECIAL_HEADERS: e.SPECIAL_HEADERS,
		METHODS_HTTP: e.METHODS_HTTP,
		METHODS_ICE: e.METHODS_ICE,
		METHODS_RTSP: e.METHODS_RTSP,
		METHOD_MAP: e.METHOD_MAP,
		H_METHOD_MAP: e.H_METHOD_MAP,
		STATUSES_HTTP: e.STATUSES_HTTP
	};
})), y$1 = /* @__PURE__ */ c$2(((e, t) => {
	let { Buffer: r } = (/* @__PURE__ */ n())(`node:buffer`), i;
	Object.defineProperty(t, "exports", { get: () => i ||= r.from(`AGFzbQEAAAABJwdgAX8Bf2ADf39/AX9gAn9/AGABfwBgBH9/f38Bf2AAAGADf39/AALLAQgDZW52GHdhc21fb25faGVhZGVyc19jb21wbGV0ZQAEA2VudhV3YXNtX29uX21lc3NhZ2VfYmVnaW4AAANlbnYLd2FzbV9vbl91cmwAAQNlbnYOd2FzbV9vbl9zdGF0dXMAAQNlbnYUd2FzbV9vbl9oZWFkZXJfZmllbGQAAQNlbnYUd2FzbV9vbl9oZWFkZXJfdmFsdWUAAQNlbnYMd2FzbV9vbl9ib2R5AAEDZW52GHdhc21fb25fbWVzc2FnZV9jb21wbGV0ZQAAAzU0BQYAAAMAAAAAAAADAQMAAwMDAAACAAAAAAICAgICAgICAgIBAQEBAQEBAQEBAwAAAwAAAAQFAXABExMFAwEAAgYIAX8BQcDZBAsHxQcoBm1lbW9yeQIAC19pbml0aWFsaXplAAgZX19pbmRpcmVjdF9mdW5jdGlvbl90YWJsZQEAC2xsaHR0cF9pbml0AAkYbGxodHRwX3Nob3VsZF9rZWVwX2FsaXZlADcMbGxodHRwX2FsbG9jAAsGbWFsbG9jADkLbGxodHRwX2ZyZWUADARmcmVlAAwPbGxodHRwX2dldF90eXBlAA0VbGxodHRwX2dldF9odHRwX21ham9yAA4VbGxodHRwX2dldF9odHRwX21pbm9yAA8RbGxodHRwX2dldF9tZXRob2QAEBZsbGh0dHBfZ2V0X3N0YXR1c19jb2RlABESbGxodHRwX2dldF91cGdyYWRlABIMbGxodHRwX3Jlc2V0ABMObGxodHRwX2V4ZWN1dGUAFBRsbGh0dHBfc2V0dGluZ3NfaW5pdAAVDWxsaHR0cF9maW5pc2gAFgxsbGh0dHBfcGF1c2UAFw1sbGh0dHBfcmVzdW1lABgbbGxodHRwX3Jlc3VtZV9hZnRlcl91cGdyYWRlABkQbGxodHRwX2dldF9lcnJubwAaF2xsaHR0cF9nZXRfZXJyb3JfcmVhc29uABsXbGxodHRwX3NldF9lcnJvcl9yZWFzb24AHBRsbGh0dHBfZ2V0X2Vycm9yX3BvcwAdEWxsaHR0cF9lcnJub19uYW1lAB4SbGxodHRwX21ldGhvZF9uYW1lAB8SbGxodHRwX3N0YXR1c19uYW1lACAabGxodHRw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AXRrQT5qIQILIAEgAjYCHCABQgA3AhAgAkECdEH01wBqIQACQEHI1QAoAgAiA0EBIAJ0IgdxRQRAIAAgATYCAEHI1QAgAyAHcjYCACABIAA2AhggASABNgIIIAEgATYCDAwBCyAEQRkgAkEBdmtBACACQR9HG3QhAiAAKAIAIQACQANAIAAiAygCBEF4cSAERg0BIAJBHXYhACACQQF0IQIgAyAAQQRxakEQaiIHKAIAIgANAAsgByABNgIAIAEgAzYCGCABIAE2AgwgASABNgIIDAELIAMoAggiACABNgIMIAMgATYCCCABQQA2AhggASADNgIMIAEgADYCCAtB5NUAQeTVACgCAEEBayIAQX8gABs2AgALCwcAIAAtACgLBwAgAC0AKgsHACAALQArCwcAIAAtACkLBwAgAC8BNAsHACAALQAwC0ABBH8gACgCGCEBIAAvAS4hAiAALQAoIQMgACgCOCEEIAAQOCAAIAQ2AjggACADOgAoIAAgAjsBLiAAIAE2AhgL5YUCAgd/A34gASACaiEEAkAgACIDKAIMIgANACADKAIEBEAgAyABNgIECyMAQRBrIgkkAAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAn8CQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAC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C0HjAQwHC0HXAQwGC0HYAQwFC0HZAQwEC0HaAQwDC0HbAQwCC0HdAQwBC0HcAQshAgNAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQCADAn8CQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAn8CQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAn8CQAJAAkACQAJAAkACQAJ/AkACQAJAAn8CQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAIAMCfwJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACfwJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAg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ogKiAqICogKiAqICogKiAqICogKiAqICogIAogILIAQgAUEBaiIBRw0AC0HJACECDOwCCyABQQFqIQEgA0Evai0AAEEBcQ2lAiADQQA2AhwgAyABNgIUIANBlxA2AhAgA0EKNgIMQQAhAgzrAgsgASAERwRAA0AgAS0AAEEgRw0VIAQgAUEBaiIBRw0AC0H4ACECDOsCC0H4ACECDOoCCyADQQI6ACgMOAtBACECIANBADYCHCADQb8LNgIQIANBAjYCDCADIAFBAWo2AhQM6AILQQAhAgzOAgtBDSECDM0CC0ETIQIMzAILQRUhAgzLAgtBFiECDMoCC0EYIQIMyQILQRkhAgzIAgtBGiECDMcCC0EbIQIMxgILQRwhAgzFAgtBHSECDMQCC0EeIQIMwwILQR8hAgzCAgtBICECDMECC0EiIQIMwAILQSMhAgy/AgtBJSECDL4CC0HlACECDL0CCyADQT02AhwgAyABNgIUIAMgADYCDEEAIQIM1QILIANBGzYCHCADIAE2AhQgA0GkHDYCECADQRU2AgxBACECDNQCCyADQSA2AhwgAyABNgIUIANBmBo2AhAgA0EVNgIMQQAhAgzTAgsgA0ETNgIcIAMgATYCFCADQZgaNgIQIANBFTYCDEEAIQIM0gILIANBCzYCHCADIAE2AhQgA0GYGjYCECADQRU2AgxBACECDNECCyADQRA2AhwgAyABNgIUIANBmBo2AhAgA0EVNgIMQQAhAgzQAgsgA0EgNgIcIAMgATYCFCADQaQcNgIQIANBFTYCDEEAIQIMzwILIANBCzYCHCADIAE2AhQgA0GkHDYCECADQRU2AgxBACECDM4CCyADQQw2AhwgAyABNgIUIANBpBw2AhAgA0EVNgIMQQAhAgzNAgtBACECIANBADYCHCADIAE2AhQgA0HdDjYCECADQRI2AgwMzAILAkADQAJAIAEtAABBCmsOBAACAgACCyAEIAFBAWoiAUcNAAtB/QEhAgzMAgsCQAJAIAMtADZBAUcNAEEAIQACQCADKAI4IgJFDQAgAigCYCICRQ0AIAMgAhEAACEACyAARQ0AIABBFUcNASADQfwBNgIcIAMgATYCFCADQdwZNgIQIANBFTYCDEEAIQIMzQILQdwBIQIMswILIANBADYCHCADIAE2AhQgA0H5CzYCECADQR82AgxBACECDMsCCwJAAkAgAy0AKEEBaw4CBAEAC0HbASECDLICC0HUASECDLECCyADQQI6ADFBACEAAkAgAygCOCICRQ0AIAIoAgAiAkUNACADIAIRAAAhAAsgAEUEQEHdASECDLECCyAAQRVHBEAgA0EANgIcIAMgATYCFCADQbQMNgIQIANBEDYCDEEAIQIMygILIANB+wE2AhwgAyABNgIUIANBgRo2AhAgA0EVNgIMQQAhAgzJAgsgASAERgRAQfoBIQIMyQILIAEtAABByABGDQEgA0EBOgAoC0HAASECDK4CC0HaASECDK0CCyABIARHBEAgA0EMNgIIIAMgATYCBEHZASECDK0CC0H5ASECDMUCCyABIARGBEBB+AEhAgzFAgsgAS0AAEHIAEcNBCABQQFqIQFB2AEhAgyrAgsgASAERgRAQfcBIQIMxAILAkACQCABLQAAQcUAaw4QAAUFBQUFBQUFBQUFBQUFAQULIAFBAWohAUHWASECDKsCCyABQQFqIQFB1wEhAgyqAgtB9gEhAiABIARGDcICIAMoAgAiACAEIAFraiEFIAEgAGtBAmohBgJAA0AgAS0AACAAQbrVAGotAABHDQMgAEECRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADMMCCyADKAIEIQAgA0IANwMAIAMgACAGQQFqIgEQLiIARQRAQeMBIQIMqgILIANB9QE2AhwgAyABNgIUIAMgADYCDEEAIQIMwgILQfQBIQIgASAERg3BAiADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEG41QBqLQAARw0CIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzCAgsgA0GBBDsBKCADKAIEIQAgA0IANwMAIAMgACAGQQFqIgEQLiIADQMMAgsgA0EANgIAC0EAIQIgA0EANgIcIAMgATYCFCADQeUfNgIQIANBCDYCDAy/AgtB1QEhAgylAgsgA0HzATYCHCADIAE2AhQgAyAANgIMQQAhAgy9AgtBACEAAkAgAygCOCICRQ0AIAIoAkAiAkUNACADIAIRAAAhAAsgAEUNbiAAQRVHBEAgA0EANgIcIAMgATYCFCADQYIPNgIQIANBIDYCDEEAIQIMvQILIANBjwE2AhwgAyABNgIUIANB7Bs2AhAgA0EVNgIMQQAhAgy8AgsgASAERwRAIANBDTYCCCADIAE2AgRB0wEhAgyjAgtB8gEhAgy7AgsgASAERgRAQfEBIQIMuwILAkACQAJAIAEtAABByABrDgsAAQgICAgICAgIAggLIAFBAWohAUHQASECDKMCCyABQQFqIQFB0QEhAgyiAgsgAUEBaiEBQdIBIQIMoQILQfABIQIgASAERg25AiADKAIAIgAgBCABa2ohBiABIABrQQJqIQUDQCABLQAAIABBtdUAai0AAEcNBCAAQQJGDQMgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAY2AgAMuQILQe8BIQIgASAERg24AiADKAIAIgAgBCABa2ohBiABIABrQQFqIQUDQCABLQAAIABBs9UAai0AAEcNAyAAQQFGDQIgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAY2AgAMuAILQe4BIQIgASAERg23AiADKAIAIgAgBCABa2ohBiABIABrQQJqIQUDQCABLQAAIABBsNUAai0AAEcNAiAAQQJGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAY2AgAMtwILIAMoAgQhACADQgA3AwAgAyAAIAVBAWoiARArIgBFDQIgA0HsATYCHCADIAE2AhQgAyAANgIMQQAhAgy2AgsgA0EANgIACyADKAIEIQAgA0EANgIEIAMgACABECsiAEUNnAIgA0HtATYCHCADIAE2AhQgAyAANgIMQQAhAgy0AgtBzwEhAgyaAgtBACEAAkAgAygCOCICRQ0AIAIoAjQiAkUNACADIAIRAAAhAAsCQCAABEAgAEEVRg0BIANBADYCHCADIAE2AhQgA0HqDTYCECADQSY2AgxBACECDLQCC0HOASECDJoCCyADQesBNgIcIAMgATYCFCADQYAbNgIQIANBFTYCDEEAIQIMsgILIAEgBEYEQEHrASECDLICCyABLQAAQS9GBEAgAUEBaiEBDAELIANBADYCHCADIAE2AhQgA0GyODYCECADQQg2AgxBACECDLECC0HNASECDJcCCyABIARHBEAgA0EONgIIIAMgATYCBEHMASECDJcCC0HqASECDK8CCyABIARGBEBB6QEhAgyvAgsgAS0AAEEwayIAQf8BcUEKSQRAIAMgADoAKiABQQFqIQFBywEhAgyWAgsgAygCBCEAIANBADYCBCADIAAgARAvIgBFDZcCIANB6AE2AhwgAyABNgIUIAMgADYCDEEAIQIMrgILIAEgBEYEQEHnASECDK4CCwJAIAEtAABBLkYEQCABQQFqIQEMAQsgAygCBCEAIANBADYCBCADIAAgARAvIgBFDZgCIANB5gE2AhwgAyABNgIUIAMgADYCDEEAIQIMrgILQcoBIQIMlAILIAEgBEYEQEHlASECDK0CC0EAIQBBASEFQQEhB0EAIQICQAJAAkACQAJAAn8CQAJAAkACQAJAAkACQCABLQAAQTBrDgoKCQABAgMEBQYICwtBAgwGC0EDDAULQQQMBAtBBQwDC0EGDAILQQcMAQtBCAshAkEAIQVBACEHDAILQQkhAkEBIQBBACEFQQAhBwwBC0EAIQVBASECCyADIAI6ACsgAUEBaiEBAkACQCADLQAuQRBxDQACQAJAAkAgAy0AKg4DAQACBAsgB0UNAwwCCyAADQEMAgsgBUUNAQsgAygCBCEAIANBADYCBCADIAAgARAvIgBFDQIgA0HiATYCHCADIAE2AhQgAyAANgIMQQAhAgyvAgsgAygCBCEAIANBADYCBCADIAAgARAvIgBFDZoCIANB4wE2AhwgAyABNgIUIAMgADYCDEEAIQIMrgILIAMoAgQhACADQQA2AgQgAyAAIAEQLyIARQ2YAiADQeQBNgIcIAMgATYCFCADIAA2AgwMrQILQckBIQIMkwILQQAhAAJAIAMoAjgiAkUNACACKAJEIgJFDQAgAyACEQAAIQALAkAgAARAIABBFUYNASADQQA2AhwgAyABNgIUIANBpA02AhAgA0EhNgIMQQAhAgytAgtByAEhAgyTAgsgA0HhATYCHCADIAE2AhQgA0HQGjYCECADQRU2AgxBACECDKsCCyABIARGBEBB4QEhAgyrAgsCQCABLQAAQSBGBEAgA0EAOwE0IAFBAWohAQwBCyADQQA2AhwgAyABNgIUIANBmRE2AhAgA0EJNgIMQQAhAgyrAgtBxwEhAgyRAgsgASAERgRAQeABIQIMqgILAkAgAS0AAEEwa0H/AXEiAkEKSQRAIAFBAWohAQJAIAMvATQiAEGZM0sNACADIABBCmwiADsBNCAAQf7/A3EgAkH//wNzSw0AIAMgACACajsBNAwCC0EAIQIgA0EANgIcIAMgATYCFCADQZUeNgIQIANBDTYCDAyrAgsgA0EANgIcIAMgATYCFCADQZUeNgIQIANBDTYCDEEAIQIMqgILQcYBIQIMkAILIAEgBEYEQEHfASECDKkCCwJAIAEtAABBMGtB/wFxIgJBCkkEQCABQQFqIQECQCADLwE0IgBBmTNLDQAgAyAAQQpsIgA7ATQgAEH+/wNxIAJB//8Dc0sNACADIAAgAmo7ATQMAgtBACECIANBADYCHCADIAE2AhQgA0GVHjYCECADQQ02AgwMqgILIANBADYCHCADIAE2AhQgA0GVHjYCECADQQ02AgxBACECDKkCC0HFASECDI8CCyABIARGBEBB3gEhAgyoAgsCQCABLQAAQTBrQf8BcSICQQpJBEAgAUEBaiEBAkAgAy8BNCIAQZkzSw0AIAMgAEEKbCIAOwE0IABB/v8DcSACQf//A3NLDQAgAyAAIAJqOwE0DAILQQAhAiADQQA2AhwgAyABNgIUIANBlR42AhAgA0ENNgIMDKkCCyADQQA2AhwgAyABNgIUIANBlR42AhAgA0ENNgIMQQAhAgyoAgtBxAEhAgyOAgsgASAERgRAQd0BIQIMpwILAkACQAJAAkAgAS0AAEEKaw4XAgMDAAMDAwMDAwMDAwMDAwMDAwMDAwEDCyABQQFqDAULIAFBAWohAUHDASECDI8CCyABQQFqIQEgA0Evai0AAEEBcQ0IIANBADYCHCADIAE2AhQgA0GNCzYCECADQQ02AgxBACECDKcCCyADQQA2AhwgAyABNgIUIANBjQs2AhAgA0ENNgIMQQAhAgymAgsgASAERwRAIANBDzYCCCADIAE2AgRBASECDI0CC0HcASECDKUCCwJAAkADQAJAIAEtAABBCmsOBAIAAAMACyAEIAFBAWoiAUcNAAtB2wEhAgymAgsgAygCBCEAIANBADYCBCADIAAgARAtIgBFBEAgAUEBaiEBDAQLIANB2gE2AhwgAyAANgIMIAMgAUEBajYCFEEAIQIMpQILIAMoAgQhACADQQA2AgQgAyAAIAEQLSIADQEgAUEBagshAUHBASECDIoCCyADQdkBNgIcIAMgADYCDCADIAFBAWo2AhRBACECDKICC0HCASECDIgCCyADQS9qLQAAQQFxDQEgA0EANgIcIAMgATYCFCADQeQcNgIQIANBGTYCDEEAIQIMoAILIAEgBEYEQEHZASEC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IAFBAWohAUGeASECDOQBCyABQQFqIQFBnwEhAgzjAQtBtwEhAiABIARGDfsBIAMoAgAiACAEIAFraiEFIAEgAGtBA2ohBgJAA0AgAS0AACAAQezUAGotAABHDSggAEEDRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPwBCyADQQA2AgAgBkEBaiEBQQ0MKAtBtgEhAiABIARGDfoBIAMoAgAiACAEIAFraiEFIAEgAGtBAmohBgJAA0AgAS0AACAAQaHVAGotAABHDScgAEECRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPsBCyADQQA2AgAgBkEBaiEBQQwMJwtBtQEhAiABIARGDfkBIAMoAgAiACAEIAFraiEFIAEgAGtBAWohBgJAA0AgAS0AACAAQerUAGotAABHDSYgAEEBRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPoBCyADQQA2AgAgBkEBaiEBQQMMJgtBtAEhAiABIARGDfgBIAMoAgAiACAEIAFraiEFIAEgAGtBAWohBgJAA0AgAS0AACAAQejUAGotAABHDSUgAEEBRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPkBCyADQQA2AgAgBkEBaiEBQSYMJQsgASAERgRAQbMBIQIM+AELAkACQCABLQAAQdQAaw4CAAEnCyABQQFqIQFBmQEhAgzfAQsgAUEBaiEBQZoBIQIM3gELQbIBIQIgASAERg32ASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEHm1ABqLQAARw0jIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAz3AQsgA0EANgIAIAZBAWohAUEnDCMLQbEBIQIgASAERg31ASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEHk1ABqLQAARw0iIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAz2AQsgA0EANgIAIAZBAWohAUEcDCILQbABIQIgASAERg30ASADKAIAIgAgBCABa2ohBSABIABrQQVqIQYCQANAIAEtAAAgAEHe1ABqLQAARw0hIABBBUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAz1AQsgA0EANgIAIAZBAWohAUEGDCELQa8BIQIgASAERg3zASADKAIAIgAgBCABa2ohBSABIABrQQRqIQYCQANAIAEtAAAgAEHZ1ABqLQAARw0gIABBBEYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAz0AQsgA0EANgIAIAZBAWohAUEZDCALIAEgBEYEQEGuASECDPMBCwJAAkACQAJAIAEtAABBLWsOIwAkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJAEkJCQkJAIkJCQDJAsgAUEBaiEBQY4BIQIM3AELIAFBAWohAUGPASECDNsBCyABQQFqIQFBlAEhAgzaAQsgAUEBaiEBQZUBIQIM2QELQa0BIQIgASAERg3xASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEHX1ABqLQAARw0eIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzyAQsgA0EANgIAIAZBAWohAUELDB4LIAEgBEYEQEGsASECDPEBCwJAAkAgAS0AAEHBAGsOAwAgASALIAFBAWohAUGQASECDNgBCyABQQFqIQFBkwEhAgzXAQsgASAERgRAQasBIQIM8AELAkACQCABLQAAQcEAaw4PAB8fHx8fHx8fHx8fHx8BHwsgAUEBaiEBQZEBIQIM1wELIAFBAWohAUGSASECDNYBCyABIARGBEBBqgEhAgzvAQsgAS0AAEHMAEcNHCABQQFqIQFBCgwbC0GpASECIAEgBEYN7QEgAygCACIAIAQgAWtqIQUgASAAa0EFaiEGAkADQCABLQAAIABB0dQAai0AAEcNGiAAQQVGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM7gELIANBADYCACAGQQFqIQFBHgwaC0GoASECIAEgBEYN7AEgAygCACIAIAQgAWtqIQUgASAAa0EGaiEGAkADQCABLQAAIABBytQAai0AAEcNGSAAQQZGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM7QELIANBADYCACAGQQFqIQFBFQwZC0GnASECIAEgBEYN6wEgAygCACIAIAQgAWtqIQUgASAAa0ECaiEGAkADQCABLQAAIABBx9QAai0AAEcNGCAAQQJGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM7AELIANBADYCACAGQQFqIQFBFwwYC0GmASECIAEgBEYN6gEgAygCACIAIAQgAWtqIQUgASAAa0EFaiEGAkADQCABLQAAIABBwdQAai0AAEcNFyAAQQVGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM6wELIANBADYCACAGQQFqIQFBGAwXCyABIARGBEBBpQEhAgzqAQsCQAJAIAEtAABByQBrDgcAGRkZGRkBGQsgAUEBaiEBQYsBIQIM0QELIAFBAWohAUGMASECDNABC0GkASECIAEgBEYN6AEgAygCACIAIAQgAWtqIQUgASAAa0EBaiEGAkADQCABLQAAIABBptUAai0AAEcNFSAAQQFGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM6QELIANBADYCACAGQQFqIQFBCQwVC0GjASECIAEgBEYN5wEgAygCACIAIAQgAWtqIQUgASAAa0EBaiEGAkADQCABLQAAIABBpNUAai0AAEcNFCAAQQFGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM6AELIANBADYCACAGQQFqIQFBHwwUC0GiASECIAEgBEYN5gEgAygCACIAIAQgAWtqIQUgASAAa0ECaiEGAkADQCABLQAAIABBvtQAai0AAEcNEyAAQQJGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM5wELIANBADYCACAGQQFqIQFBAgwTC0GhASECIAEgBEYN5QEgAygCACIAIAQgAWtqIQUgASAAa0EBaiEGA0AgAS0AACAAQbzUAGotAABHDREgAEEBRg0CIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADOUBCyABIARGBEBBoAEhAgzlAQtBASABLQAAQd8ARw0RGiABQQFqIQFBhwEhAgzLAQsgA0EANgIAIAZBAWohAUGIASECDMoBC0GfASECIAEgBEYN4gEgAygCACIAIAQgAWtqIQUgASAAa0EIaiEGAkADQCABLQAAIABBhNUAai0AAEcNDyAAQQhGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM4wELIANBADYCACAGQQFqIQFBKQwPC0GeASECIAEgBEYN4QEgAygCACIAIAQgAWtqIQUgASAAa0EDaiEGAkADQCABLQAAIABBuNQAai0AAEcNDiAAQQNGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM4gELIANBADYCACAGQQFqIQFBLQwOCyABIARGBEBBnQEhAgzhAQsgAS0AAEHFAEcNDiABQQFqIQFBhAEhAgzHAQsgASAERgRAQZwBIQIM4AELAkACQCABLQAAQcwAaw4IAA8PDw8PDwEPCyABQQFqIQFBggEhAgzHAQsgAUEBaiEBQYMBIQIMxgELQZsBIQIgASAERg3eASADKAIAIgAgBCABa2ohBSABIABrQQRqIQYCQANAIAEtAAAgAEGz1ABqLQAARw0LIABBBEYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzfAQsgA0EANgIAIAZBAWohAUEjDAsLQZoBIQIgASAERg3dASADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEGw1ABqLQAARw0KIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzeAQsgA0EANgIAIAZBAWohAUEADAoLIAEgBEYEQEGZASECDN0BCwJAAkAgAS0AAEHIAGsOCAAMDAwMDAwBDAsgAUEBaiEBQf0AIQIMxAELIAFBAWohAUGAASECDMMBCyABIARGBEBBmAEhAgzcAQsCQAJAIAEtAABBzgBrDgMACwELCyABQQFqIQFB/gAhAgzDAQsgAUEBaiEBQf8AIQIMwgELIAEgBEYEQEGXASECDNsBCyABLQAAQdkARw0IIAFBAWohAUEIDAcLQZYBIQIgASAERg3ZASADKAIAIgAgBCABa2ohBSABIABrQQNqIQYCQANAIAEtAAAgAEGs1ABqLQAARw0GIABBA0YNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzaAQsgA0EANgIAIAZBAWohAUEFDAYLQZUBIQIgASAERg3YASADKAIAIgAgBCABa2ohBSABIABrQQVqIQYCQANAIAEtAAAgAEGm1ABqLQAARw0FIABBBUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzZAQsgA0EANgIAIAZBAWohAUEWDAULQZQBIQIgASAERg3XASADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEGh1QBqLQAARw0EIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzYAQsgA0EANgIAIAZBAWohAUEQDAQLIAEgBEYEQEGTASECDNcBCwJAAkAgAS0AAEHDAGsODAAGBgYGBgYGBgYGAQYLIAFBAWohAUH5ACECDL4BCyABQQFqIQFB+gAhAgy9AQtBkgEhAiABIARGDdUBIAMoAgAiACAEIAFraiEFIAEgAGtBBWohBgJAA0AgAS0AACAAQaDUAGotAABHDQIgAEEFRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADNYBCyADQQA2AgAgBkEBaiEBQSQMAgsgA0EANgIADAILIAEgBEYEQEGRASECDNQBCyABLQAAQcwARw0BIAFBAWohAUETCzoAKSADKAIEIQAgA0EANgIEIAMgACABEC4iAA0CDAELQQAhAiADQQA2AhwgAyABNgIUIANB/h82AhAgA0EGNgIMDNEBC0H4ACECDLcBCyADQZABNgIcIAMgATYCFCADIAA2AgxBACECDM8BC0EAIQACQCADKAI4IgJFDQAgAigCQCICRQ0AIAMgAhEAACEACyAARQ0AIABBFUYNASADQQA2AhwgAyABNgIUIANBgg82AhAgA0EgNgIMQQAhAgzOAQtB9wAhAgy0AQsgA0GPATYCHCADIAE2AhQgA0HsGzYCECADQRU2AgxBACECDMwBCyABIARGBEBBjwEhAgzMAQsCQCABLQAAQSBGBEAgAUEBaiEBDAELIANBADYCHCADIAE2AhQgA0GbHzYCECADQQY2AgxBACECDMwBC0ECIQIMsgELA0AgAS0AAEEgRw0CIAQgAUEBaiIBRw0AC0GOASECDMoBCyABIARGBEBBjQEhAgzKAQsCQCABLQAAQQlrDgRKAABKAAtB9QAhAgywAQsgAy0AKUEFRgRAQfYAIQIMsAELQfQAIQIMrwELIAEgBEYEQEGMASECDMgBCyADQRA2AgggAyABNgIEDAoLIAEgBEYEQEGLASECDMcBCwJAIAEtAABBCWsOBEcAAEcAC0HzACECDK0BCyABIARHBEAgA0EQNgIIIAMgATYCBEHxACECDK0BC0GKASECDMUBCwJAIAEgBEcEQANAIAEtAABBoNAAai0AACIAQQNHBEACQCAAQQFrDgJJAAQLQfAAIQIMrwELIAQgAUEBaiIBRw0AC0GIASEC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BCABQQFqIgFHDQALQfsAIQIMpwELIAMoAgQhACADQQA2AgQgAyAAIAEQLCIARQ0DIANB2wA2AhwgAyABNgIUIAMgADYCDEEAIQIMpgELIAMoAgQhACADQQA2AgQgAyAAIAEQLCIARQ0DIANB3QA2AhwgAyABNgIUIAMgADYCDEEAIQIMpQELIAMoAgQhACADQQA2AgQgAyAAIAEQLCIARQ0DIANB+gA2AhwgAyABNgIUIAMgADYCDEEAIQIMpAELIANBADYCHCADIAE2AhQgA0G8CjYCECADQQc2AgxBACECDKMBC0HPACECDIkBC0HRACECDIgBC0HnACECDIcBCyABIARGBEBB+gAhAgygAQsCQCABLQAAQQlrDgQgAAAgAAsgAUEBaiEBQeYAIQIMhgELIAEgBEYEQEH5ACECDJ8BCwJAIAEtAABBCWsOBB8AAB8AC0EAIQACQCADKAI4IgJFDQAgAigCOCICRQ0AIAMgAhEAACEACyAARQRAQeIBIQIMhgELIABBFUcEQCADQQA2AhwgAyABNgIUIANByQ02AhAgA0EaNgIMQQAhAgyfAQsgA0H4ADYCHCADIAE2AhQgA0HqGjYCECADQRU2AgxBACECDJ4BCyABIARHBEAgA0ENNgIIIAMgATYCBEHkACECDIUBC0H3ACECDJ0BCyABIARGBEBB9gAhAgydAQsCQAJAAkAgAS0AAEHIAGsOCwABCwsLCwsLCwsCCwsgAUEBaiEBQd0AIQIMhQELIAFBAWohAUHgACECDIQBCyABQQFqIQFB4wAhAgyDAQtB9QAhAiABIARGDZsBIAMoAgAiACAEIAFraiEFIAEgAGtBAmohBgJAA0AgAS0AACAAQbXVAGotAABHDQggAEECRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADJwBCyADKAIEIQAgA0IANwMAIAMgACAGQQFqIgEQKyIABEAgA0H0ADYCHCADIAE2AhQgAyAANgIMQQAhAgycAQtB4gAhAgyCAQtBACEAAkAgAygCOCICRQ0AIAIoAjQiAkUNACADIAIRAAAhAAsCQCAABEAgAEEVRg0BIANBADYCHCADIAE2AhQgA0HqDTYCECADQSY2AgxBACECDJwBC0HhACECDIIBCyADQfMANgIcIAMgATYCFCADQYAbNgIQIANBFTYCDEEAIQIMmgELIAMtACkiAEEja0ELSQ0JAkAgAEEGSw0AQQEgAHRBygBxRQ0ADAoLQQAhAiADQQA2AhwgAyABNgIUIANB7Qk2AhAgA0EINgIMDJkBC0HyACECIAEgBEYNmAEgAygCACIAIAQgAWtqIQUgASAAa0EBaiEGAkADQCABLQAAIABBs9UAai0AAEcNBSAAQQFGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAMmQELIAMoAgQhACADQgA3AwAgAyAAIAZBAWoiARArIgAEQCADQfEANgIcIAMgATYCFCADIAA2AgxBACECDJkBC0HfACECDH8LQQAhAAJAIAMoAjgiAkUNACACKAI0IgJFDQAgAyACEQAAIQALAkAgAARAIABBFUYNASADQQA2AhwgAyABNgIUIANB6g02AhAgA0EmNgIMQQAhAgyZAQtB3gAhAgx/CyADQfAANgIcIAMgATYCFCADQYAbNgIQIANBFTYCDEEAIQIMlwELIAMtAClBIUYNBiADQQA2AhwgAyABNgIUIANBkQo2AhAgA0EINgIMQQAhAgyWAQtB7wAhAiABIARGDZUBIAMoAgAiACAEIAFraiEFIAEgAGtBAmohBgJAA0AgAS0AACAAQbDVAGotAABHDQIgAEECRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADJYBCyADKAIEIQAgA0IANwMAIAMgACAGQQFqIgEQKyIARQ0CIANB7QA2AhwgAyABNgIUIAMgADYCDEEAIQIMlQELIANBADYCAAsgAygCBCEAIANBADYCBCADIAAgARArIgBFDYABIANB7gA2AhwgAyABNgIUIAMgADYCDEEAIQIMkwELQdwAIQIMeQtBACEAAkAgAygCOCICRQ0AIAIoAjQiAkUNACADIAIRAAAhAAsCQCAABEAgAEEVRg0BIANBADYCHCADIAE2AhQgA0HqDTYCECADQSY2AgxBACECDJMBC0HbACECDHkLIANB7AA2AhwgAyABNgIUIANBgBs2AhAgA0EVNgIMQQAhAgyRAQsgAy0AKSIAQSNJDQAgAEEuRg0AIANBADYCHCADIAE2AhQgA0HJCTYCECADQQg2AgxBACECDJABC0HaACECDHYLIAEgBEYEQEHrACECDI8BCwJAIAEtAABBL0YEQCABQQFqIQEMAQsgA0EANgIcIAMgATYCFCADQbI4NgIQIANBCDYCDEEAIQIMjwELQdkAIQIMdQsgASAERwRAIANBDjYCCCADIAE2AgRB2AAhAgx1C0HqACECDI0BCyABIARGBEBB6QAhAgyNAQsgAS0AAEEwayIAQf8BcUEKSQRAIAMgADoAKiABQQFqIQFB1wAhAgx0CyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNeiADQegANgIcIAMgATYCFCADIAA2AgxBACECDIwBCyABIARGBEBB5wAhAgyMAQsCQCABLQAAQS5GBEAgAUEBaiEBDAELIAMoAgQhACADQQA2AgQgAyAAIAEQLyIARQ17IANB5gA2AhwgAyABNgIUIAMgADYCDEEAIQIMjAELQdYAIQIMcgsgASAERgRAQeUAIQIMiwELQQAhAEEBIQVBASEHQQAhAgJAAkACQAJAAkACfwJAAkACQAJAAkACQAJAIAEtAABBMGsOCgoJAAECAwQFBggLC0ECDAYLQQMMBQtBBAwEC0EFDAMLQQYMAgtBBwwBC0EICyECQQAhBUEAIQcMAgtBCSECQQEhAEEAIQVBACEHDAELQQAhBUEBIQILIAMgAjoAKyABQQFqIQECQAJAIAMtAC5BEHENAAJAAkACQCADLQAqDgMBAAIECyAHRQ0DDAILIAANAQwCCyAFRQ0BCyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNAiADQeIANgIcIAMgATYCFCADIAA2AgxBACECDI0BCyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNfSADQeMANgIcIAMgATYCFCADIAA2AgxBACECDIwBCyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNeyADQeQANgIcIAMgATYCFCADIAA2AgwMiwELQdQAIQIMcQsgAy0AKUEiRg2GAUHTACECDHALQQAhAAJAIAMoAjgiAkUNACACKAJEIgJFDQAgAyACEQAAIQALIABFBEBB1QAhAgxwCyAAQRVHBEAgA0EANgIcIAMgATYCFCADQaQNNgIQIANBITYCDEEAIQIMiQELIANB4QA2AhwgAyABNgIUIANB0Bo2AhAgA0EVNgIMQQAhAgyIAQsgASAERgRAQeAAIQIMiAELAkACQAJAAkACQCABLQAAQQprDgQBBAQABAsgAUEBaiEBDAELIAFBAWohASADQS9qLQAAQQFxRQ0BC0HSACECDHALIANBADYCHCADIAE2AhQgA0G2ETYCECADQQk2AgxBACECDIgBCyADQQA2AhwgAyABNgIUIANBthE2AhAgA0EJNgIMQQAhAgyHAQsgASAERgRAQd8AIQIMhwELIAEtAABBCkYEQCABQQFqIQEMCQsgAy0ALkHAAHENCCADQQA2AhwgAyABNgIUIANBthE2AhAgA0ECNgIMQQAhAgyGAQsgASAERgRAQd0AIQIMhgELIAEtAAAiAkENRgRAIAFBAWohAUHQACECDG0LIAEhACACQQlrDgQFAQEFAQsgBCABIgBGBEBB3AAhAgyFAQsgAC0AAEEKRw0AIABBAWoMAgtBACECIANBADYCHCADIAA2AhQgA0HKLTYCECADQQc2AgwMgwELIAEgBEYEQEHbACECDIMBCwJAIAEtAABBCWsOBAMAAAMACyABQQFqCyEBQc4AIQIMaAsgASAERgRAQdoAIQIMgQELIAEtAABBCWsOBAABAQABC0EAIQIgA0EANgIcIANBmhI2AhAgA0EHNgIMIAMgAUEBajYCFAx/CyADQYASOwEqQQAhAAJAIAMoAjgiAkUNACACKAI4IgJFDQAgAyACEQAAIQALIABFDQAgAEEVRw0BIANB2QA2AhwgAyABNgIUIANB6ho2AhAgA0EVNgIMQQAhAgx+C0HNACECDGQLIANBADYCHCADIAE2AhQgA0HJDTYCECADQRo2AgxBACECDHwLIAEgBEYEQEHZACECDHwLIAEtAABBIEcNPSABQQFqIQEgAy0ALkEBcQ09IANBADYCHCADIAE2AhQgA0HCHDYCECADQR42AgxBACECDHsLIAEgBEYEQEHYACECDHsLAkACQAJAAkACQCABLQAAIgBBCmsOBAIDAwABCyABQQFqIQFBLCECDGULIABBOkcNASADQQA2AhwgAyABNgIUIANB5xE2AhAgA0EKNgIMQQAhAgx9CyABQQFqIQEgA0Evai0AAEEBcUUNcyADLQAyQYABcUUEQCADQTJqIQIgAxA1QQAhAAJAIAMoAjgiBkUNACAGKAIoIgZFDQAgAyAGEQAAIQALAkACQCAADhZNTEsBAQEBAQEBAQEBAQEBAQEBAQEAAQsgA0EpNgIcIAMgATYCFCADQawZNgIQIANBFTYCDEEAIQIMfgsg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c3BvbnNlIHN0YXR1cwBFeHBlY3RlZCBMRiBhZnRlciBoZWFkZXJzAEludmFsaWQgY2hhcmFjdGVyIGluIGNodW5rIGV4dGVuc2lvbnMAVXNlciBjYWxsYmFjayBlcnJvcgBgb25fcmVzZXRgIGNhbGxiYWNrIGVycm9yAGBvbl9jaHVua19oZWFkZXJgIGNhbGxiYWNrIGVycm9yAGBvbl9tZXNzYWdlX2JlZ2luYCBjYWxsYmFjayBlcnJvcgBgb25fY2h1bmtfZXh0ZW5zaW9uX3ZhbHVlYCBjYWxsYmFjayBlcnJvcgBgb25fc3RhdHVzX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fdmVyc2lvbl9jb21wbGV0ZWAgY2FsbGJhY2sgZXJyb3IAYG9uX3VybF9jb21wbGV0ZWAgY2FsbGJhY2sgZXJyb3IAYG9uX3Byb3RvY29sX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fY2h1bmtfY29tcGxldGVgIGNhbGxiYWNrIGVycm9yAGBvbl9oZWFkZXJfdmFsdWVfY29tcGxldGVgIGNhbGxiYWNrIGVycm9yAGBvbl9tZXNzYWdlX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fbWV0aG9kX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25faGVhZGVyX2ZpZWxkX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fY2h1bmtfZXh0ZW5zaW9uX25hbWVgIGNhbGxiYWNrIGVycm9yAFVuZXhwZWN0ZWQgY2hhciBpbiB1cmwgc2VydmVyAEludmFsaWQgaGVhZGVyIHZhbHVlIGNoYXIASW52YWxpZCBoZWFkZXIgZmllbGQgY2hhcgBTcGFuIGNhbGxiYWNrIGVycm9yIGluIG9uX3ZlcnNpb24ASW52YWxpZCBtaW5vciB2ZXJzaW9uAEludmFsaWQgbWFqb3IgdmVyc2lvbgBFeHBlY3RlZCBzcGFjZSBhZnRlciB2ZXJzaW9uAEV4cGVjdGVkIENSTEYgYWZ0ZXIgdmVyc2lvbgBJbnZhbGlkIEhUVFAgdmVyc2lvbgBJbnZhbGlkIGhlYWRlciB0b2tlbgBTcGFuIGNhbGxiYWNrIGVycm9yIGluIG9uX3VybABJbnZhbGlkIGNoYXJhY3RlcnMgaW4gdXJsAFVuZXhwZWN0ZWQgc3RhcnQgY2hhciBpbiB1cmwARG91YmxlIEAgaW4gdXJsAFNwYW4gY2FsbGJhY2sgZXJyb3IgaW4gb25fcHJvdG9jb2wARW1wdHkgQ29udGVudC1MZW5ndGgASW52YWxpZCBjaGFyYWN0ZXIgaW4gQ29udGVudC1MZW5ndGgAVHJhbnNmZXItRW5jb2RpbmcgY2FuJ3QgYmUgcHJlc2VudCB3aXRoIENvbnRlbnQtTGVuZ3RoAER1cGxpY2F0ZSBDb250ZW50LUxlbmd0aABJbnZhbGlkIGNoYXIgaW4gdXJsIHBhdGgAQ29udGVudC1MZW5ndGggY2FuJ3QgYmUgcHJlc2VudCB3aXRoIFRyYW5zZmVyLUVuY29kaW5nAE1pc3NpbmcgZXhwZWN0ZWQgQ1IgYWZ0ZXIgY2h1bmsgc2l6ZQBFeHBlY3RlZCBMRiBhZnRlciBjaHVuayBzaXplAEludmFsaWQgY2hhcmFjdGVyIGluIGNodW5rIHNpemUAU3BhbiBjYWxsYmFjayBlcnJvciBpbiBvbl9oZWFkZXJfdmFsdWUAU3BhbiBjYWxsYmFjayBlcnJvciBpbiBvbl9jaHVua19leHRlbnNpb25fdmFsdWUASW52YWxpZCBjaGFyYWN0ZXIgaW4gY2h1bmsgZXh0ZW5zaW9ucyB2YWx1ZQBVbmV4cGVjdGVkIHdoaXRlc3BhY2UgYWZ0ZXIgaGVhZGVyIHZhbHVlAE1pc3NpbmcgZXhwZWN0ZWQgQ1IgYWZ0ZXIgaGVhZGVyIHZhbHVlAE1pc3NpbmcgZXhwZWN0ZWQgTEYgYWZ0ZXIgaGVhZGVyIHZhbHVlAEludmFsaWQgYFRyYW5zZmVyLUVuY29kaW5nYCBoZWFkZXIgdmFsdWUATWlzc2luZyBleHBlY3RlZCBDUiBhZnRlciBjaHVuayBleHRlbnNpb24gdmFsdWUASW52YWxpZCBjaGFyYWN0ZXIgaW4gY2h1bmsgZXh0ZW5zaW9ucyBxdW90ZSB2YWx1ZQBJbnZhbGlkIHF1b3RlZC1wYWlyIGluIGNodW5rIGV4dGVuc2lvbnMgcXVvdGVkIHZhbHVlAEludmFsaWQgY2hhcmFjdGVyIGluIGNodW5rIGV4dGVuc2lvbnMgcXVvdGVkIHZhbHVlAFBhdXNlZCBieSBvbl9oZWFkZXJzX2NvbXBsZXRlAEludmFsaWQgRU9GIHN0YXRlAG9uX3Jlc2V0IHBhdXNlAG9uX2NodW5rX2hlYWRlciBwYXVzZQBvbl9tZXNzYWdlX2JlZ2luIHBhdXNlAG9uX2NodW5rX2V4dGVuc2lvbl92YWx1ZSBwYXVzZQBvbl9zdGF0dXNfY29tcGxldGUgcGF1c2UAb25fdmVyc2lvbl9jb21wbGV0ZSBwYXVzZQBvbl91cmxfY29tcGxldGUgcGF1c2UAb25fcHJvdG9jb2xfY29tcGxldGUgcGF1c2UAb25fY2h1bmtfY29tcGxldGUgcGF1c2UAb25faGVhZGVyX3ZhbHVlX2NvbXBsZXRlIHBhdXNlAG9uX21lc3NhZ2VfY29tcGxldGUgcGF1c2UAb25fbWV0aG9kX2NvbXBsZXRlIHBhdXNlAG9uX2hlYWRlcl9maWVsZF9jb21wbGV0ZSBwYXVzZQBvbl9jaHVua19leHRlbnNpb25fbmFtZSBwYXVzZQBVbmV4cGVjdGVkIHNwYWNlIGFmdGVyIHN0YXJ0IGxpbmUATWlzc2luZyBleHBlY3RlZCBDUiBhZnRlciByZXNwb25zZSBsaW5lAFNwYW4gY2FsbGJhY2sgZXJyb3IgaW4gb25fY2h1bmtfZXh0ZW5zaW9uX25hbWUASW52YWxpZCBjaGFyYWN0ZXIgaW4gY2h1bmsgZXh0ZW5zaW9ucyBuYW1lAE1pc3NpbmcgZXhwZWN0ZWQgQ1IgYWZ0ZXIgY2h1bmsgZXh0ZW5zaW9uIG5hbWUASW52YWxpZCBzdGF0dXMgY29kZQBQYXVzZSBvbiBDT05ORUNUL1VwZ3JhZGUAUGF1c2Ugb24gUFJJL1VwZ3JhZGUARXhwZWN0ZWQgSFRUUC8yIENvbm5lY3Rpb24gUHJlZmFjZQBTcGFuIGNhbGxiYWNrIGVycm9yIGluIG9uX21ldGhvZABFeHBlY3RlZCBzcGFjZSBhZnRlciBtZXRob2QAU3BhbiBjYWxsYmFjayBlcnJvciBpbiBvbl9oZWFkZXJfZmllbGQAUGF1c2VkAEludmFsaWQgd29yZCBlbmNvdW50ZXJlZABJbnZhbGlkIG1ldGhvZCBlbmNvdW50ZXJlZABNaXNzaW5nIGV4cGVjdGVkIENSIGFmdGVyIGNodW5rIGRhdGEARXhwZWN0ZWQgTEYgYWZ0ZXIgY2h1bmsgZGF0YQBVbmV4cGVjdGVkIGNoYXIgaW4gdXJsIHNjaGVtYQBSZXF1ZXN0IGhhcyBpbnZhbGlkIGBUcmFuc2Zlci1FbmNvZGluZ2AARGF0YSBhZnRlciBgQ29ubmVjdGlvbjogY2xvc2VgAFNXSVRDSF9QUk9YWQBVU0VfUFJPWFkATUtBQ1RJVklUWQBVTlBST0NFU1NBQkxFX0VOVElUWQBRVUVSWQBDT1BZAE1PVkVEX1BFUk1BTkVOVExZAFRPT19FQVJMWQBOT1RJRlkARkFJTEVEX0RFUEVOREVOQ1kAQkFEX0dBVEVXQVkAUExBWQBQVVQAQ0hFQ0tPVVQAR0FURVdBWV9USU1FT1VUAFJFUVVFU1RfVElNRU9VVABORVRXT1JLX0NPTk5FQ1RfVElNRU9VVABDT05ORUNUSU9OX1RJTUVPVVQATE9HSU5fVElNRU9VVABORVRXT1JLX1JFQURfVElNRU9VVABQT1NUAE1JU0RJUkVDVEVEX1JFUVVFU1QAQ0xJRU5UX0NMT1NFRF9SRVFVRVNUAENMSUVOVF9DTE9TRURfTE9BRF9CQUxBTkNFRF9SRVFVRVNUAEJBRF9SRVFVRVNUAEhUVFBfUkVRVUVTVF9TRU5UX1RPX0hUVFBTX1BPUlQAUkVQT1JUAElNX0FfVEVBUE9UAFJFU0VUX0NPTlRFTlQATk9fQ09OVEVOVABQQVJUSUFMX0NPTlRFTlQASFBFX0lOVkFMSURfQ09OU1RBTlQASFBFX0NCX1JFU0VUAEdFVABIUEVfU1RSSUNUAENPTkZMSUNUAFRFTVBPUkFSWV9SRURJUkVDVABQRVJNQU5FTlRfUkVESVJFQ1QAQ09OTkVDVABNVUxUSV9TVEFUVVMASFBFX0lOVkFMSURfU1RBVFVTAFRPT19NQU5ZX1JFUVVFU1RTAEVBUkxZX0hJTlRTAFVOQVZBSUxBQkxFX0ZPUl9MRUdBTF9SRUFTT05TAE9QVElPTlMAU1dJVENISU5HX1BST1RPQ09MUwBWQVJJQU5UX0FMU09fTkVHT1RJQVRFUwBNVUxUSVBMRV9DSE9JQ0VTAElOVEVSTkFMX1NFUlZFUl9FUlJPUgBXRUJfU0VSVkVSX1VOS05PV05fRVJST1IAUkFJTEdVTl9FUlJPUgBJREVOVElUWV9QUk9WSURFUl9BVVRIRU5USUNBVElPTl9FUlJPUgBTU0xfQ0VSVElGSUNBVEVfRVJST1IASU5WQUxJRF9YX0ZPUldBUkRFRF9GT1IAU0VUX1BBUkFNRVRFUgBHRVRfUEFSQU1FVEVSAEhQRV9VU0VSAFNFRV9PVEhFUgBIUEVfQ0JfQ0hVTktfSEVBREVSAEV4cGVjdGVkIExGIGFmdGVyIENSAE1LQ0FMRU5EQVIAU0VUVVAAV0VCX1NFUlZFUl9JU19ET1dOAFRFQVJET1dOAEhQRV9DTE9TRURfQ09OTkVDVElPTgBIRVVSSVNUSUNfRVhQSVJBVElPTgBESVNDT05ORUNURURfT1BFUkFUSU9OAE5PTl9BVVRIT1JJVEFUSVZFX0lORk9STUFUSU9OAEhQRV9JTlZBTElEX1ZFUlNJT04ASFBFX0NCX01FU1NBR0VfQkVHSU4AU0lURV9JU19GUk9aRU4ASFBFX0lOVkFMSURfSEVBREVSX1RPS0VOAElOVkFMSURfVE9LRU4ARk9SQklEREVOAEVOSEFOQ0VfWU9VUl9DQUxNAEhQRV9JTlZBTElEX1VSTABCTE9DS0VEX0JZX1BBUkVOVEFMX0NPTlRST0wATUtDT0wAQUNMAEhQRV9JTlRFUk5BTABSRVFVRVNUX0hFQURFUl9GSUVMRFNfVE9PX0xBUkdFX1VOT0ZGSUNJQUwASFBFX09LAFVOTElOSwBVTkxPQ0sAUFJJAFJFVFJZX1dJVEgASFBFX0lOVkFMSURfQ09OVEVOVF9MRU5HVEgASFBFX1VORVhQRUNURURfQ09OVEVOVF9MRU5HVEgARkxVU0gAUFJPUFBBVENIAE0tU0VBUkNIAFVSSV9UT09fTE9ORwBQUk9DRVNTSU5HAE1JU0NFTExBTkVPVVNfUEVSU0lTVEVOVF9XQVJOSU5HAE1JU0NFTExBTkVPVVNfV0FSTklORwBIUEVfSU5WQUxJRF9UUkFOU0ZFUl9FTkNPRElORwBFeHBlY3RlZCBDUkxGAEhQRV9JTlZBTElEX0NIVU5LX1NJWkUATU9WRQBDT05USU5VRQBIUEVfQ0JfU1RBVFVTX0NPTVBMRVRFAEhQRV9DQl9IRUFERVJTX0NPTVBMRVRFAEhQRV9DQl9WRVJTSU9OX0NPTVBMRVRFAEhQRV9DQl9VUkxfQ09NUExFVEUASFBFX0NCX1BST1RPQ09MX0NPTVBMRVRFAEhQRV9DQl9DSFVOS19DT01QTEVURQBIUEVfQ0JfSEVBREVSX1ZBTFVFX0NPTVBMRVRFAEhQRV9DQl9DSFVOS19FWFRFTlNJT05fVkFMVUVfQ09NUExFVEUASFBFX0NCX0NIVU5LX0VYVEVOU0lPTl9OQU1FX0NPTVBMRVRFAEhQRV9DQl9NRVNTQUdFX0NPTVBMRVRFAEhQRV9DQl9NRVRIT0RfQ09NUExFVEUASFBFX0NCX0hFQURFUl9GSUVMRF9DT01QTEVURQBERUxFVEUASFBFX0lOVkFMSURfRU9GX1NUQVRFAElOVkFMSURfU1NMX0NFUlRJRklDQVRFAFBBVVNFAE5PX1JFU1BPTlNFAFVOU1VQUE9SVEVEX01FRElBX1RZUEUAR09ORQBOT1RfQUNDRVBUQUJMRQBTRVJWSUNFX1VOQVZBSUxBQkxFAFJBTkdFX05PVF9TQVRJU0ZJQUJMRQBPUklHSU5fSVNfVU5SRUFDSEFCTEUAUkVTUE9OU0VfSVNfU1RBTEUAUFVSR0UATUVSR0UAUkVRVUVTVF9IRUFERVJfRklFTERTX1RPT19MQVJHRQBSRVFVRVNUX0hFQURFUl9UT09fTEFSR0UAUEFZTE9BRF9UT09fTEFSR0UASU5TVUZGSUNJRU5UX1NUT1JBR0UASFBFX1BBVVNFRF9VUEdSQURFAEhQRV9QQVVTRURfSDJfVVBHUkFERQBTT1VSQ0UAQU5OT1VOQ0UAVFJBQ0UASFBFX1VORVhQRUNURURfU1BBQ0UAREVTQ1JJQkUAVU5TVUJTQ1JJQkUAUkVDT1JEAEhQRV9JTlZBTElEX01FVEhPRABOT1RfRk9VTkQAUFJPUEZJTkQAVU5CSU5EAFJFQklORABVTkFVVEhPUklaRUQATUVUSE9EX05PVF9BTExPV0VEAEhUVFBfVkVSU0lPTl9OT1RfU1VQUE9SVEVEAEFMUkVBRFlfUkVQT1JURUQAQUNDRVBURUQATk9UX0lNUExFTUVOVEVEAExPT1BfREVURUNURUQASFBFX0NSX0VYUEVDVEVEAEhQRV9MRl9FWFBFQ1RFRABDUkVBVEVEAElNX1VTRUQASFBFX1BBVVNFRABUSU1FT1VUX09DQ1VSRUQAUEFZTUVOVF9SRVFVSVJFRABQUkVDT05ESVRJT05fUkVRVUlSRUQAUFJPWFlfQVVUSEVOVElDQVRJT05fUkVRVUlSRUQATkVUV09SS19BVVRIRU5USUNBVElPTl9SRVFVSVJFRABMRU5HVEhfUkVRVUlSRUQAU1NMX0NFUlRJRklDQVRFX1JFUVVJUkVEAFVQR1JBREVfUkVRVUlSRUQAUEFHRV9FWFBJUkVEAFBSRUNPTkRJVElPTl9GQUlMRUQARVhQRUNUQVRJT05fRkFJTEVEAFJFVkFMSURBVElPTl9GQUlMRUQAU1NMX0hBTkRTSEFLRV9GQUlMRUQATE9DS0VEAFRSQU5TRk9STUFUSU9OX0FQUExJRUQATk9UX01PRElGSUVEAE5PVF9FWFRFTkRFRABCQU5EV0lEVEhfTElNSVRfRVhDRUVERUQAU0lURV9JU19PVkVSTE9BREVEAEhFQUQARXhwZWN0ZWQgSFRUUC8sIFJUU1AvIG9yIElDRS8A5xUAAK8VAACkEgAAkhoAACYWAACeFAAA2xkAAHkVAAB+EgAA/hQAADYVAAALFgAA2BYAAPMSAABCGAAArBYAABIVAAAUFwAA7xcAAEgUAABxFwAAshoAAGsZAAB+GQAANRQAAIIaAABEFwAA/RYAAB4YAACHFwAAqhkAAJMSAAAHGAAALBcAAMoXAACkFwAA5xUAAOcVAABYFwAAOxgAAKASAAAtHAAAwxEAAEgRAADeEgAAQhMAAKQZAAD9EAAA9xUAAKUVAADvFgAA+BkAAEoWAABWFgAA9RUAAAoaAAAIGgAAARoAAKsVAABCEgAA1xAAAEwRAAAFGQAAVBYAAB4RAADKGQAAyBkAAE4WAAD/GAAAcRQAAPAVAADuFQAAlBkAAPwVAAC/GQAAmxkAAHwUAABDEQAAcBgAAJUUAAAnFAAAGRQAANUSAADUGQAARBYAAPcQAEG5OwsBAQBB0DsL4AEBAQIBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQBBuj0LBAEAAAIAQdE9C14DBAMDAwMDAAADAwADAwADAwMDAwMDAwMDAAUAAAAAAAMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAAAAAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAAwADAEG6PwsEAQAAAgBB0T8LXgMAAwMDAwMAAAMDAAMDAAMDAwMDAwMDAwMABAAFAAAAAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAAAADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwADAAMAQbDBAAsNbG9zZWVlcC1hbGl2ZQBBycEACwEBAEHgwQAL4AEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQBBycMACwEBAEHgwwAL5wEBAQEBAQEBAQEBAQECAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAWNodW5rZWQAQfHFAAteAQABAQEBAQAAAQEAAQEAAQEBAQEBAQEBAQAAAAAAAAABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEAAQBB0McACyFlY3Rpb25lbnQtbGVuZ3Rob25yb3h5LWNvbm5lY3Rpb24AQYDIAAsgcmFuc2Zlci1lbmNvZGluZ3BncmFkZQ0KDQpTTQ0KDQoAQanIAAsFAQIAAQMAQcDIAAtfBAUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUAQanKAAsFAQIAAQMAQcDKAAtfBAUFBgUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUAQanMAAsEAQAAAQBBwcwAC14CAgACAgICAgICAgICAgICAgICAgICAgICAgICAgIAAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAEGpzgALBQECAAEDAEHAzgALXwQFAAAFBQUFBQUFBQUFBQYFBQUFBQUFBQUFBQUABQAHCAUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQAFAAUABQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUAAAAFAEGp0AALBQEBAAEBAEHA0AALAQEAQdrQAAtBAgAAAAAAAAMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAAAAAAAAAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAQanSAAsFAQEAAQEAQcDSAAsBAQBBytIACwYCAAAAAAIAQeHSAAs6AwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAAAAAAAADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwBBoNQAC50BTk9VTkNFRUNLT1VUTkVDVEVURUNSSUJFTFVTSEVURUFEU0VBUkNIUkdFQ1RJVklUWUxFTkRBUlZFT1RJRllQVElPTlNDSFNFQVlTVEFUQ0hHRVVFUllPUkRJUkVDVE9SVFJDSFBBUkFNRVRFUlVSQ0VCU0NSSUJFQVJET1dOQUNFSU5ETktDS1VCU0NSSUJFVFRQQ0VUU1BBRFRQLw==`, `base64`) });
})), b = /* @__PURE__ */ c$2(((e, t) => {
	let { Buffer: r } = (/* @__PURE__ */ n())(`node:buffer`), i;
	Object.defineProperty(t, "exports", { get: () => i ||= r.from(`AGFzbQEAAAABJwdgAX8Bf2ADf39/AX9gAn9/AGABfwBgBH9/f38Bf2AAAGADf39/AALLAQgDZW52GHdhc21fb25faGVhZGVyc19jb21wbGV0ZQAEA2VudhV3YXNtX29uX21lc3NhZ2VfYmVnaW4AAANlbnYLd2FzbV9vbl91cmwAAQNlbnYOd2FzbV9vbl9zdGF0dXMAAQNlbnYUd2FzbV9vbl9oZWFkZXJfZmllbGQAAQNlbnYUd2FzbV9vbl9oZWFkZXJfdmFsdWUAAQNlbnYMd2FzbV9vbl9ib2R5AAEDZW52GHdhc21fb25fbWVzc2FnZV9jb21wbGV0ZQAAAzU0BQYAAAMAAAAAAAADAQMAAwMDAAACAAAAAAICAgICAgICAgIBAQEBAQEBAQEBAwAAAwAAAAQFAXABExMFAwEAAgYIAX8BQcDZBAsHxQcoBm1lbW9yeQIAC19pbml0aWFsaXplAAgZX19pbmRpcmVjdF9mdW5jdGlvbl90YWJsZQEAC2xsaHR0cF9pbml0AAkYbGxodHRwX3Nob3VsZF9rZWVwX2FsaXZlADcMbGxodHRwX2FsbG9jAAsGbWFsbG9jADkLbGxodHRwX2ZyZWUADARmcmVlAAwPbGxodHRwX2dldF90eXBlAA0VbGxodHRwX2dldF9odHRwX21ham9yAA4VbGxodHRwX2dldF9odHRwX21pbm9yAA8RbGxodHRwX2dldF9tZXRob2QAEBZsbGh0dHBfZ2V0X3N0YXR1c19jb2RlABESbGxodHRwX2dldF91cGdyYWRlABIMbGxodHRwX3Jlc2V0ABMObGxodHRwX2V4ZWN1dGUAFBRsbGh0dHBfc2V0dGluZ3NfaW5pdAAVDWxsaHR0cF9maW5pc2gAFgxsbGh0dHBfcGF1c2UAFw1sbGh0dHBfcmVzdW1lABgbbGxodHRwX3Jlc3VtZV9hZnRlcl91cGdyYWRlABkQbGxodHRwX2dldF9lcnJubwAaF2xsaHR0cF9nZXRfZXJyb3JfcmVhc29uABsXbGxodHRwX3NldF9lcnJvcl9yZWFzb24AHBRsbGh0dHBfZ2V0X2Vycm9yX3BvcwAdEWxsaHR0cF9lcnJub19uYW1lAB4SbGxodHRwX21ldGhvZF9uYW1lAB8SbGxodHRwX3N0YXR1c19uYW1lACAabGxodHRwX3NldF9sZW5pZW50X2hlYWRlcnMAISFsbGh0dHBfc2V0X2xlbmllbnRfY2h1bmtlZF9sZW5ndGgAIh1sbGh0dHBfc2V0X2xlbmllbnRfa2VlcF9hbGl2ZQAjJGxsaHR0cF9zZXRfbGVuaWVudF90cmFuc2Zlcl9lbmNvZGluZwAkGmxsaHR0cF9zZXRfbGVuaWVudF92ZXJzaW9uACUjbGxodHRwX3NldF9sZW5pZW50X2RhdGFfYWZ0ZXJfY2xvc2UAJidsbGh0dHBfc2V0X2xlbmllbnRfb3B0aW9uYWxfbGZfYWZ0ZXJfY3IAJyxsbGh0dHBfc2V0X2xlbmllbnRfb3B0aW9uYWxfY3JsZl9hZnRlcl9jaHVuawAoKGxsaHR0cF9zZXRfbGVuaWVudF9vcHRpb25hbF9jcl9iZWZvcmVfbGYAKSpsbGh0dHBfc2V0X2xlbmllbnRfc3BhY2VzX2FmdGVyX2NodW5rX3NpemUAKhhsbGh0dHBfbWVzc2FnZV9uZWVkc19lb2YANgkYAQBBAQsSAQIDBAUKBgcyNDMuKy8tLDAxCuzaAjQWAEHA1QAoAgAEQAALQcDVAEEBNgIACxQAIAAQOCAAIAI2AjggACABOgAoCxQAIAAgAC8BNCAALQAwIAAQNxAACx4BAX9BwAAQOiIBEDggAUGACDYCOCABIAA6ACggAQuPDAEHfwJAIABFDQAgAEEIayIBIABBBGsoAgAiAEF4cSIEaiEFAkAgAEEBcQ0AIABBA3FFDQEgASABKAIAIgBrIgFB1NUAKAIASQ0BIAAgBGohBAJAAkBB2NUAKAIAIAFHBEAgAEH/AU0EQCAAQQN2IQMgASgCCCIAIAEoAgwiAkYEQEHE1QBBxNUAKAIAQX4gA3dxNgIADAULIAIgADYCCCAAIAI2AgwMBAsgASgCGCEGIAEgASgCDCIARwRAIAAgASgCCCICNgIIIAIgADYCDAwDCyABQRRqIgMoAgAiAkUEQCABKAIQIgJFDQIgAUEQaiEDCwNAIAMhByACIgBBFGoiAygCACICDQAgAEEQaiEDIAAoAhAiAg0ACyAHQQA2AgAMAgsgBSgCBCIAQQNxQQNHDQIgBSAAQX5xNgIEQczVACAENgIAIAUgBDYCACABIARBAXI2AgQMAwtBACEACyAGRQ0AAkAgASgCHCICQQJ0QfTXAGoiAygCACABRgRAIAMgADYCACAADQFByNUAQcjVACgCAEF+IAJ3cTYCAAwCCyAGQRBBFCAGKAIQIAFGG2ogADYCACAARQ0BCyAAIAY2AhggASgCECICBEAgACACNgIQIAIgADYCGAsgAUEUaigCACICRQ0AIABBFGogAjYCACACIAA2AhgLIAEgBU8NACAFKAIEIgBBAXFFDQACQAJAAkACQCAAQQJxRQRAQdzVACgCACAFRgRAQdzVACABNgIAQdDVAEHQ1QAoAgAgBGoiADYCACABIABBAXI2AgQgAUHY1QAoAgBHDQZBzNUAQQA2AgBB2NUAQQA2AgAMBgtB2NUAKAIAIAVGBEBB2NUAIAE2AgBBzNUAQczVACgCACAEaiIANgIAIAEgAEEBcjYCBCAAIAFqIAA2AgAMBgsgAEF4cSAEaiEEIABB/wFNBEAgAEEDdiEDIAUoAggiACAFKAIMIgJGBEBBxNUAQcTVACgCAEF+IAN3cTYCAAwFCyACIAA2AgggACACNgIMDAQLIAUoAhghBiAFIAUoAgwiAEcEQEHU1QAoAgAaIAAgBSgCCCICNgIIIAIgADYCDAwDCyAFQRRqIgMoAgAiAkUEQCAFKAIQIgJFDQIgBUEQaiEDCwNAIAMhByACIgBBFGoiAygCACICDQAgAEEQaiEDIAAoAhAiAg0ACyAHQQA2AgAMAgsgBSAAQX5xNgIEIAEgBGogBDYCACABIARBAXI2AgQMAwtBACEACyAGRQ0AAkAgBSgCHCICQQJ0QfTXAGoiAygCACAFRgRAIAMgADYCACAADQFByNUAQcjVACgCAEF+IAJ3cTYCAAwCCyAGQRBBFCAGKAIQIAVGG2ogADYCACAARQ0BCyAAIAY2AhggBSgCECICBEAgACACNgIQIAIgADYCGAsgBUEUaigCACICRQ0AIABBFGogAjYCACACIAA2AhgLIAEgBGogBDYCACABIARBAXI2AgQgAUHY1QAoAgBHDQBBzNUAIAQ2AgAMAQsgBEH/AU0EQCAEQXhxQezVAGohAAJ/QcTVACgCACICQQEgBEEDdnQiA3FFBEBBxNUAIAIgA3I2AgAgAAwBCyAAKAIICyICIAE2AgwgACABNgIIIAEgADYCDCABIAI2AggMAQtBHyECIARB////B00EQCAEQSYgBEEIdmciAGt2QQFxIABBAXRrQT5qIQILIAEgAjYCHCABQgA3AhAgAkECdEH01wBqIQACQEHI1QAoAgAiA0EBIAJ0IgdxRQRAIAAgATYCAEHI1QAgAyAHcjYCACABIAA2AhggASABNgIIIAEgATYCDAwBCyAEQRkgAkEBdmtBACACQR9HG3QhAiAAKAIAIQACQANAIAAiAygCBEF4cSAERg0BIAJBHXYhACACQQF0IQIgAyAAQQRxakEQaiIHKAIAIgANAAsgByABNgIAIAEgAzYCGCABIAE2AgwgASABNgIIDAELIAMoAggiACABNgIMIAMgATYCCCABQQA2AhggASADNgIMIAEgADYCCAtB5NUAQeTVACgCAEEBayIAQX8gABs2AgALCwcAIAAtACgLBwAgAC0AKgsHACAALQArCwcAIAAtACkLBwAgAC8BNAsHACAALQAwC0ABBH8gACgCGCEBIAAvAS4hAiAALQAoIQMgACgCOCEEIAAQOCAAIAQ2AjggACADOgAoIAAgAjsBLiAAIAE2AhgLhocCAwd/A34BeyABIAJqIQQCQCAAIgMoAgwiAA0AIAMoAgQEQCADIAE2AgQLIwBBEGsiCSQAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACfwJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAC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DAgLQeMBDAcLQdcBDAYLQdgBDAULQdkBDAQLQdoBDAMLQdsBDAILQd0BDAELQdwBCyECA0ACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAIAMCfwJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACfwJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACfwJAAkACQAJAAkACQAJAAn8CQAJAAkACfwJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAgAwJ/AkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJ/AkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQAJAAkAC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A0EXNgIcIAMgADYCDCADIAFBAWo2AhQM+AILIABBFUYNI0EAIQIgA0EANgIcIAMgATYCFCADQdYMNgIQIANBIzYCDAz3AgsgAygCBCEAQQAhAiADQQA2AgQgAyAAIAEQNCIARQRAIAFBAWohAQwdCyADQRk2AhwgAyAANgIMIAMgAUEBajYCFAz2AgsgAygCBCEAQQAhAiADQQA2AgQgAyAAIAEQNCIARQRAIAFBAWohAQzvAgsgA0EaNgIcIAMgADYCDCADIAFBAWo2AhQM9QILIABBFUYNH0EAIQIgA0EANgIcIAMgATYCFCADQdAPNgIQIANBIjYCDAz0AgsgAygCBCEAIANBADYCBCADIAAgARAzIgBFBEAgAUEBaiEBDBsLIANBHDYCHCADIAA2AgwgAyABQQFqNgIUQQAhAgzzAgsgAygCBCEAIANBADYCBCADIAAgARAzIgBFBEAgAUEBaiEBDOsCCyADQR02AhwgAyAANgIMIAMgAUEBajYCFEEAIQIM8gILIABBO0cNASABQQFqIQELQSYhAgzXAgtBACECIANBADYCHCADIAE2AhQgA0GfFTYCECADQQw2AgwM7wILIAEgBEcEQANAIAEtAABBIEcNhAIgBCABQQFqIgFHDQALQSwhAgzvAgtBLCECDO4CCyABIARGBEBBNCECDO4CCwJAAkADQAJAIAEtAABBCmsOBAIAAAMACyAEIAFBAWoiAUcNAAtBNCECDO8CCyADKAIEIQAgA0EANgIEIAMgACABEDEiAEUNnwIgA0EyNgIcIAMgATYCFCADIAA2AgxBACECDO4CCyADKAIEIQAgA0EANgIEIAMgACABEDEiAEUEQCABQQFqIQEMnwILIANBMjYCHCADIAA2AgwgAyABQQFqNgIUQQAhAgztAgsgASAERwRAAkADQCABLQAAQTBrIgBB/wFxQQpPBEBBOiECDNcCCyADKQMgIgtCmbPmzJmz5swZVg0BIAMgC0IKfiIKNwMgIAogAK1C/wGDIgtCf4VWDQEgAyAKIAt8NwMgIAQgAUEBaiIBRw0AC0HAACECDO4CCyADKAIEIQAgA0EANgIEIAMgACABQQFqIgEQMSIADRcM4gILQcAAIQIM7AILIAEgBEYEQEHJACECDOwCCwJAA0ACQCABLQAAQQlrDhgAAqICogKpAqICogKiAqICogKiAqICogKiAqICogKiAqICogKiAqICogKiAgCiAgsgBCABQQFqIgFHDQALQckAIQIM7AILIAFBAWohASADQS9qLQAAQQFxDaUCIANBADYCHCADIAE2AhQgA0GXEDYCECADQQo2AgxBACECDOsCCyABIARHBEADQCABLQAAQSBHDRUgBCABQQFqIgFHDQALQfgAIQIM6wILQfgAIQIM6gILIANBAjoAKAw4C0EAIQIgA0EANgIcIANBvws2AhAgA0ECNgIMIAMgAUEBajYCFAzoAgtBACECDM4CC0ENIQIMzQILQRMhAgzMAgtBFSECDMsCC0EWIQIMygILQRghAgzJAgtBGSECDMgCC0EaIQIMxwILQRshAgzGAgtBHCECDMUCC0EdIQIMxAILQR4hAgzDAgtBHyECDMICC0EgIQIMwQILQSIhAgzAAgtBIyECDL8CC0ElIQIMvgILQeUAIQIMvQILIANBPTYCHCADIAE2AhQgAyAANgIMQQAhAgzVAgsgA0EbNgIcIAMgATYCFCADQaQcNgIQIANBFTYCDEEAIQIM1AILIANBIDYCHCADIAE2AhQgA0GYGjYCECADQRU2AgxBACECDNMCCyADQRM2AhwgAyABNgIUIANBmBo2AhAgA0EVNgIMQQAhAgzSAgsgA0ELNgIcIAMgATYCFCADQZgaNgIQIANBFTYCDEEAIQIM0QILIANBEDYCHCADIAE2AhQgA0GYGjYCECADQRU2AgxBACECDNACCyADQSA2AhwgAyABNgIUIANBpBw2AhAgA0EVNgIMQQAhAgzPAgsgA0ELNgIcIAMgATYCFCADQaQcNgIQIANBFTYCDEEAIQIMzgILIANBDDYCHCADIAE2AhQgA0GkHDYCECADQRU2AgxBACECDM0CC0EAIQIgA0EANgIcIAMgATYCFCADQd0ONgIQIANBEjYCDAzMAgsCQANAAkAgAS0AAEEKaw4EAAICAAILIAQgAUEBaiIBRw0AC0H9ASECDMwCCwJAAkAgAy0ANkEBRw0AQQAhAAJAIAMoAjgiAkUNACACKAJgIgJFDQAgAyACEQAAIQALIABFDQAgAEEVRw0BIANB/AE2AhwgAyABNgIUIANB3Bk2AhAgA0EVNgIMQQAhAgzNAgtB3AEhAgyzAgsgA0EANgIcIAMgATYCFCADQfkLNgIQIANBHzYCDEEAIQIMywILAkACQCADLQAoQQFrDgIEAQALQdsBIQIMsgILQdQBIQIMsQILIANBAjoAMUEAIQACQCADKAI4IgJFDQAgAigCACICRQ0AIAMgAhEAACEACyAARQRAQd0BIQIMsQILIABBFUcEQCADQQA2AhwgAyABNgIUIANBtAw2AhAgA0EQNgIMQQAhAgzKAgsgA0H7ATYCHCADIAE2AhQgA0GBGjYCECADQRU2AgxBACECDMkCCyABIARGBEBB+gEhAgzJAgsgAS0AAEHIAEYNASADQQE6ACgLQcABIQIMrgILQdoBIQIMrQILIAEgBEcEQCADQQw2AgggAyABNgIEQdkBIQIMrQILQfkBIQIMxQILIAEgBEYEQEH4ASECDMUCCyABLQAAQcgARw0EIAFBAWohAUHYASECDKsCCyABIARGBEBB9wEhAgzEAgsCQAJAIAEtAABBxQBrDhAABQUFBQUFBQUFBQUFBQUBBQsgAUEBaiEBQdYBIQIMqwILIAFBAWohAUHXASECDKoCC0H2ASECIAEgBEYNwgIgAygCACIAIAQgAWtqIQUgASAAa0ECaiEGAkADQCABLQAAIABButUAai0AAEcNAyAAQQJGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAMwwILIAMoAgQhACADQgA3AwAgAyAAIAZBAWoiARAuIgBFBEBB4wEhAgyqAgsgA0H1ATYCHCADIAE2AhQgAyAANgIMQQAhAgzCAgtB9AEhAiABIARGDcECIAMoAgAiACAEIAFraiEFIAEgAGtBAWohBgJAA0AgAS0AACAAQbjVAGotAABHDQIgAEEBRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADMICCyADQYEEOwEoIAMoAgQhACADQgA3AwAgAyAAIAZBAWoiARAuIgANAwwCCyADQQA2AgALQQAhAiADQQA2AhwgAyABNgIUIANB5R82AhAgA0EINgIMDL8CC0HVASECDKUCCyADQfMBNgIcIAMgATYCFCADIAA2AgxBACECDL0CC0EAIQACQCADKAI4IgJFDQAgAigCQCICRQ0AIAMgAhEAACEACyAARQ1uIABBFUcEQCADQQA2AhwgAyABNgIUIANBgg82AhAgA0EgNgIMQQAhAgy9AgsgA0GPATYCHCADIAE2AhQgA0HsGzYCECADQRU2AgxBACECDLwCCyABIARHBEAgA0ENNgIIIAMgATYCBEHTASECDKMCC0HyASECDLsCCyABIARGBEBB8QEhAgy7AgsCQAJAAkAgAS0AAEHIAGsOCwABCAgICAgICAgCCAsgAUEBaiEBQdABIQIMowILIAFBAWohAUHRASECDKICCyABQQFqIQFB0gEhAgyhAgtB8AEhAiABIARGDbkCIAMoAgAiACAEIAFraiEGIAEgAGtBAmohBQNAIAEtAAAgAEG11QBqLQAARw0EIABBAkYNAyAAQQFqIQAgBCABQQFqIgFHDQALIAMgBjYCAAy5AgtB7wEhAiABIARGDbgCIAMoAgAiACAEIAFraiEGIAEgAGtBAWohBQNAIAEtAAAgAEGz1QBqLQAARw0DIABBAUYNAiAAQQFqIQAgBCABQQFqIgFHDQALIAMgBjYCAAy4AgtB7gEhAiABIARGDbcCIAMoAgAiACAEIAFraiEGIAEgAGtBAmohBQNAIAEtAAAgAEGw1QBqLQAARw0CIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBjYCAAy3AgsgAygCBCEAIANCADcDACADIAAgBUEBaiIBECsiAEUNAiADQewBNgIcIAMgATYCFCADIAA2AgxBACECDLYCCyADQQA2AgALIAMoAgQhACADQQA2AgQgAyAAIAEQKyIARQ2cAiADQe0BNgIcIAMgATYCFCADIAA2AgxBACECDLQCC0HPASECDJoCC0EAIQACQCADKAI4IgJFDQAgAigCNCICRQ0AIAMgAhEAACEACwJAIAAEQCAAQRVGDQEgA0EANgIcIAMgATYCFCADQeoNNgIQIANBJjYCDEEAIQIMtAILQc4BIQIMmgILIANB6wE2AhwgAyABNgIUIANBgBs2AhAgA0EVNgIMQQAhAgyyAgsgASAERgRAQesBIQIMsgILIAEtAABBL0YEQCABQQFqIQEMAQsgA0EANgIcIAMgATYCFCADQbI4NgIQIANBCDYCDEEAIQIMsQILQc0BIQIMlwILIAEgBEcEQCADQQ42AgggAyABNgIEQcwBIQIMlwILQeoBIQIMrwILIAEgBEYEQEHpASECDK8CCyABLQAAQTBrIgBB/wFxQQpJBEAgAyAAOgAqIAFBAWohAUHLASECDJYCCyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNlwIgA0HoATYCHCADIAE2AhQgAyAANgIMQQAhAgyuAgsgASAERgRAQecBIQIMrgILAkAgAS0AAEEuRgRAIAFBAWohAQwBCyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNmAIgA0HmATYCHCADIAE2AhQgAyAANgIMQQAhAgyuAgtBygEhAgyUAgsgASAERgRAQeUBIQIMrQILQQAhAEEBIQVBASEHQQAhAgJAAkACQAJAAkACfwJAAkACQAJAAkACQAJAIAEtAABBMGsOCgoJAAECAwQFBggLC0ECDAYLQQMMBQtBBAwEC0EFDAMLQQYMAgtBBwwBC0EICyECQQAhBUEAIQcMAgtBCSECQQEhAEEAIQVBACEHDAELQQAhBUEBIQILIAMgAjoAKyABQQFqIQECQAJAIAMtAC5BEHENAAJAAkACQCADLQAqDgMBAAIECyAHRQ0DDAILIAANAQwCCyAFRQ0BCyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNAiADQeIBNgIcIAMgATYCFCADIAA2AgxBACECDK8CCyADKAIEIQAgA0EANgIEIAMgACABEC8iAEUNmgIgA0HjATYCHCADIAE2AhQgAyAANgIMQQAhAgyuAgsgAygCBCEAIANBADYCBCADIAAgARAvIgBFDZgCIANB5AE2AhwgAyABNgIUIAMgADYCDAytAgtByQEhAgyTAgtBACEAAkAgAygCOCICRQ0AIAIoAkQiAkUNACADIAIRAAAhAAsCQCAABEAgAEEVRg0BIANBADYCHCADIAE2AhQgA0GkDTYCECADQSE2AgxBACECDK0CC0HIASECDJMCCyADQeEBNgIcIAMgATYCFCADQdAaNgIQIANBFTYCDEEAIQIMqwILIAEgBEYEQEHhASECDKsCCwJAIAEtAABBIEYEQCADQQA7ATQgAUEBaiEBDAELIANBADYCHCADIAE2AhQgA0GZETYCECADQQk2AgxBACECDKsCC0HHASECDJECCyABIARGBEBB4AEhAgyqAgsCQCABLQAAQTBrQf8BcSICQQpJBEAgAUEBaiEBAkAgAy8BNCIAQZkzSw0AIAMgAEEKbCIAOwE0IABB/v8DcSACQf//A3NLDQAgAyAAIAJqOwE0DAILQQAhAiADQQA2AhwgAyABNgIUIANBlR42AhAgA0ENNgIMDKsCCyADQQA2AhwgAyABNgIUIANBlR42AhAgA0ENNgIMQQAhAgyqAgtBxgEhAgyQAgsgASAERgRAQd8BIQIMqQILAkAgAS0AAEEwa0H/AXEiAkEKSQRAIAFBAWohAQJAIAMvATQiAEGZM0sNACADIABBCmwiADsBNCAAQf7/A3EgAkH//wNzSw0AIAMgACACajsBNAwCC0EAIQIgA0EANgIcIAMgATYCFCADQZUeNgIQIANBDTYCDAyqAgsgA0EANgIcIAMgATYCFCADQZUeNgIQIANBDTYCDEEAIQIMqQILQcUBIQIMjwILIAEgBEYEQEHeASECDKgCCwJAIAEtAABBMGtB/wFxIgJBCkkEQCABQQFqIQECQCADLwE0IgBBmTNLDQAgAyAAQQpsIgA7ATQgAEH+/wNxIAJB//8Dc0sNACADIAAgAmo7ATQMAgtBACECIANBADYCHCADIAE2AhQgA0GVHjYCECADQQ02AgwMqQILIANBADYCHCADIAE2AhQgA0GVHjYCECADQQ02AgxBACECDKgCC0HEASECDI4CCyABIARGBEBB3QEhAgynAgsCQAJAAkACQCABLQAAQQprDhcCAwMAAwMDAwMDAwMDAwMDAwMDAwMDAQMLIAFBAWoMBQsgAUEBaiEBQcMBIQIMjwILIAFBAWohASADQS9qLQAAQQFxDQggA0EANgIcIAMgATYCFCADQY0LNgIQIANBDTYCDEEAIQIMpwILIANBADYCHCADIAE2AhQgA0GNCzYCECADQQ02AgxBACECDKYCCyABIARHBEAgA0EPNgIIIAMgATYCBEEBIQIMjQILQdwBIQIMpQILAkACQANAAkAgAS0AAEEKaw4EAgAAAwALIAQgAUEBaiIBRw0AC0HbASECDKYCCyADKAIEIQAgA0EANgIEIAMgACABEC0iAEUEQCABQQFqIQEMBAsgA0HaATYCHCADIAA2AgwgAyABQQFqNgIUQQAhAgylAgsgAygCBCEAIANBADYCBCADIAAgARAtIgANASABQQFqCyEBQcEBIQIMigILIANB2QE2AhwgAyAANgIMIAMgAUEBajYCFEEAIQIMogILQcIBIQIMiAILIANBL2otAABBAXENASADQQA2AhwgAyABNgIUIANB5Bw2AhAgA0EZNgIMQQAhAgygAgsgASAERgRAQdkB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CyADIAU2AgAMkAILIANBADYCACAGQQFqIQFBGgw8C0HKASECIAEgBEYNjgIgAygCACIAIAQgAWtqIQUgASAAa0EDaiEGAkADQCABLQAAIABBjdUAai0AAEcNOyAAQQNGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAMjwILIANBADYCACAGQQFqIQFBIQw7CyABIARGBEBByQEhAgyOAgsCQAJAIAEtAABBwQBrDhQAPT09PT09PT09PT09PT09PT09AT0LIAFBAWohAUGtASECDPUBCyABQQFqIQFBsAEhAgz0AQsgASAERgRAQcgBIQIMjQILAkACQCABLQAAQdUAaw4LADw8PDw8PDw8PAE8CyABQQFqIQFBrgEhAgz0AQsgAUEBaiEBQa8BIQIM8wELQccBIQIgASAERg2LAiADKAIAIgAgBCABa2ohBSABIABrQQhqIQYCQANAIAEtAAAgAEGE1QBqLQAARw04IABBCEYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyMAgsgA0EANgIAIAZBAWohAUEqDDgLIAEgBEYEQEHGASECDIsCCyABLQAAQdAARw04IAFBAWohAUElDDcLQcUBIQIgASAERg2JAiADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEGB1QBqLQAARw02IABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyKAgsgA0EANgIAIAZBAWohAUEODDYLIAEgBEYEQEHEASECDIkCCyABLQAAQcUARw02IAFBAWohAUGrASECDO8BCyABIARGBEBBwwEhAgyIAgsCQAJAAkACQCABLQAAQcIAaw4PAAECOTk5OTk5OTk5OTkDOQsgAUEBaiEBQacBIQIM8QELIAFBAWohAUGoASECDPABCyABQQFqIQFBqQEhAgzvAQsgAUEBaiEBQaoBIQIM7gELQcIBIQIgASAERg2GAiADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEH+1ABqLQAARw0zIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyHAgsgA0EANgIAIAZBAWohAUEUDDMLQcEBIQIgASAERg2FAiADKAIAIgAgBCABa2ohBSABIABrQQRqIQYCQANAIAEtAAAgAEH51ABqLQAARw0yIABBBEYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyGAgsgA0EANgIAIAZBAWohAUErDDILQcABIQIgASAERg2EAiADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEH21ABqLQAARw0xIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyFAgsgA0EANgIAIAZBAWohAUEsDDELQb8BIQIgASAERg2DAiADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEGh1QBqLQAARw0wIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyEAgsgA0EANgIAIAZBAWohAUERDDALQb4BIQIgASAERg2CAiADKAIAIgAgBCABa2ohBSABIABrQQNqIQYCQANAIAEtAAAgAEHy1ABqLQAARw0vIABBA0YNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyDAgsgA0EANgIAIAZBAWohAUEuDC8LIAEgBEYEQEG9ASECDIICCwJAAkACQAJAAkAgAS0AAEHBAGsOFQA0NDQ0NDQ0NDQ0ATQ0AjQ0AzQ0BDQLIAFBAWohAUGbASECDOwBCyABQQFqIQFBnAEhAgzrAQsgAUEBaiEBQZ0BIQIM6gELIAFBAWohAUGiASECDOkBCyABQQFqIQFBpAEhAgzoAQsgASAERgRAQbwBIQIMgQILAkACQCABLQAAQdIAaw4DADABMAsgAUEBaiEBQaMBIQIM6AELIAFBAWohAUEEDC0LQbsBIQIgASAERg3/ASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEHw1ABqLQAARw0sIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyAAgsgA0EANgIAIAZBAWohAUEdDCwLIAEgBEYEQEG6ASECDP8BCwJAAkAgAS0AAEHJAGsOBwEuLi4uLgAuCyABQQFqIQFBoQEhAgzmAQsgAUEBaiEBQSIMKwsgASAERgRAQbkBIQIM/gELIAEtAABB0ABHDSsgAUEBaiEBQaABIQIM5AELIAEgBEYEQEG4ASECDP0BCwJAAkAgAS0AAEHGAGsOCwAsLCwsLCwsLCwBLAsgAUEBaiEBQZ4BIQIM5AELIAFBAWohAUGfASECDOMBC0G3ASECIAEgBEYN+wEgAygCACIAIAQgAWtqIQUgASAAa0EDaiEGAkADQCABLQAAIABB7NQAai0AAEcNKCAAQQNGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM/AELIANBADYCACAGQQFqIQFBDQwoC0G2ASECIAEgBEYN+gEgAygCACIAIAQgAWtqIQUgASAAa0ECaiEGAkADQCABLQAAIABBodUAai0AAEcNJyAAQQJGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM+wELIANBADYCACAGQQFqIQFBDAwnC0G1ASECIAEgBEYN+QEgAygCACIAIAQgAWtqIQUgASAAa0EBaiEGAkADQCABLQAAIABB6tQAai0AAEcNJiAAQQFGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM+gELIANBADYCACAGQQFqIQFBAwwmC0G0ASECIAEgBEYN+AEgAygCACIAIAQgAWtqIQUgASAAa0EBaiEGAkADQCABLQAAIABB6NQAai0AAEcNJSAAQQFGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM+QELIANBADYCACAGQQFqIQFBJgwlCyABIARGBEBBswEhAgz4AQsCQAJAIAEtAABB1ABrDgIAAScLIAFBAWohAUGZASECDN8BCyABQQFqIQFBmgEhAgzeAQtBsgEhAiABIARGDfYBIAMoAgAiACAEIAFraiEFIAEgAGtBAWohBgJAA0AgAS0AACAAQebUAGotAABHDSMgAEEBRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPcBCyADQQA2AgAgBkEBaiEBQScMIwtBsQEhAiABIARGDfUBIAMoAgAiACAEIAFraiEFIAEgAGtBAWohBgJAA0AgAS0AACAAQeTUAGotAABHDSIgAEEBRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPYBCyADQQA2AgAgBkEBaiEBQRwMIgtBsAEhAiABIARGDfQBIAMoAgAiACAEIAFraiEFIAEgAGtBBWohBgJAA0AgAS0AACAAQd7UAGotAABHDSEgAEEFRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPUBCyADQQA2AgAgBkEBaiEBQQYMIQtBrwEhAiABIARGDfMBIAMoAgAiACAEIAFraiEFIAEgAGtBBGohBgJAA0AgAS0AACAAQdnUAGotAABHDSAgAEEERg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPQBCyADQQA2AgAgBkEBaiEBQRkMIAsgASAERgRAQa4BIQIM8wELAkACQAJAAkAgAS0AAEEtaw4jACQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkASQkJCQkAiQkJAMkCyABQQFqIQFBjgEhAgzcAQsgAUEBaiEBQY8BIQIM2wELIAFBAWohAUGUASECDNoBCyABQQFqIQFBlQEhAgzZAQtBrQEhAiABIARGDfEBIAMoAgAiACAEIAFraiEFIAEgAGtBAWohBgJAA0AgAS0AACAAQdfUAGotAABHDR4gAEEBRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADPIBCyADQQA2AgAgBkEBaiEBQQsMHgsgASAERgRAQawBIQIM8QELAkACQCABLQAAQcEAaw4DACABIAsgAUEBaiEBQZABIQIM2AELIAFBAWohAUGTASECDNcBCyABIARGBEBBqwEhAgzwAQsCQAJAIAEtAABBwQBrDg8AHx8fHx8fHx8fHx8fHwEfCyABQQFqIQFBkQEhAgzXAQsgAUEBaiEBQZIBIQIM1gELIAEgBEYEQEGqASECDO8BCyABLQAAQcwARw0cIAFBAWohAUEKDBsLQakBIQIgASAERg3tASADKAIAIgAgBCABa2ohBSABIABrQQVqIQYCQANAIAEtAAAgAEHR1ABqLQAARw0aIABBBUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzuAQsgA0EANgIAIAZBAWohAUEeDBoLQagBIQIgASAERg3sASADKAIAIgAgBCABa2ohBSABIABrQQZqIQYCQANAIAEtAAAgAEHK1ABqLQAARw0ZIABBBkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAztAQsgA0EANgIAIAZBAWohAUEVDBkLQacBIQIgASAERg3rASADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEHH1ABqLQAARw0YIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzsAQsgA0EANgIAIAZBAWohAUEXDBgLQaYBIQIgASAERg3qASADKAIAIgAgBCABa2ohBSABIABrQQVqIQYCQANAIAEtAAAgAEHB1ABqLQAARw0XIABBBUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzrAQsgA0EANgIAIAZBAWohAUEYDBcLIAEgBEYEQEGlASECDOoBCwJAAkAgAS0AAEHJAGsOBwAZGRkZGQEZCyABQQFqIQFBiwEhAgzRAQsgAUEBaiEBQYwBIQIM0AELQaQBIQIgASAERg3oASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEGm1QBqLQAARw0VIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzpAQsgA0EANgIAIAZBAWohAUEJDBULQaMBIQIgASAERg3nASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEGk1QBqLQAARw0UIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzoAQsgA0EANgIAIAZBAWohAUEfDBQLQaIBIQIgASAERg3mASADKAIAIgAgBCABa2ohBSABIABrQQJqIQYCQANAIAEtAAAgAEG+1ABqLQAARw0TIABBAkYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAznAQsgA0EANgIAIAZBAWohAUECDBMLQaEBIQIgASAERg3lASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYDQCABLQAAIABBvNQAai0AAEcNESAAQQFGDQIgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM5QELIAEgBEYEQEGgASECDOUBC0EBIAEtAABB3wBHDREaIAFBAWohAUGHASECDMsBCyADQQA2AgAgBkEBaiEBQYgBIQIMygELQZ8BIQIgASAERg3iASADKAIAIgAgBCABa2ohBSABIABrQQhqIQYCQANAIAEtAAAgAEGE1QBqLQAARw0PIABBCEYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAzjAQsgA0EANgIAIAZBAWohAUEpDA8LQZ4BIQIgASAERg3hASADKAIAIgAgBCABa2ohBSABIABrQQNqIQYCQANAIAEtAAAgAEG41ABqLQAARw0OIABBA0YNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAziAQsgA0EANgIAIAZBAWohAUEtDA4LIAEgBEYEQEGdASECDOEBCyABLQAAQcUARw0OIAFBAWohAUGEASECDMcBCyABIARGBEBBnAEhAgzgAQsCQAJAIAEtAABBzABrDggADw8PDw8PAQ8LIAFBAWohAUGCASECDMcBCyABQQFqIQFBgwEhAgzGAQtBmwEhAiABIARGDd4BIAMoAgAiACAEIAFraiEFIAEgAGtBBGohBgJAA0AgAS0AACAAQbPUAGotAABHDQsgAEEERg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADN8BCyADQQA2AgAgBkEBaiEBQSMMCwtBmgEhAiABIARGDd0BIAMoAgAiACAEIAFraiEFIAEgAGtBAmohBgJAA0AgAS0AACAAQbDUAGotAABHDQogAEECRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADN4BCyADQQA2AgAgBkEBaiEBQQAMCgsgASAERgRAQZkBIQIM3QELAkACQCABLQAAQcgAaw4IAAwMDAwMDAEMCyABQQFqIQFB/QAhAgzEAQsgAUEBaiEBQYABIQIMwwELIAEgBEYEQEGYASECDNwBCwJAAkAgAS0AAEHOAGsOAwALAQsLIAFBAWohAUH+ACECDMMBCyABQQFqIQFB/wAhAgzCAQsgASAERgRAQZcBIQIM2wELIAEtAABB2QBHDQggAUEBaiEBQQgMBwtBlgEhAiABIARGDdkBIAMoAgAiACAEIAFraiEFIAEgAGtBA2ohBgJAA0AgAS0AACAAQazUAGotAABHDQYgAEEDRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADNoBCyADQQA2AgAgBkEBaiEBQQUMBgtBlQEhAiABIARGDdgBIAMoAgAiACAEIAFraiEFIAEgAGtBBWohBgJAA0AgAS0AACAAQabUAGotAABHDQUgAEEFRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADNkBCyADQQA2AgAgBkEBaiEBQRYMBQtBlAEhAiABIARGDdcBIAMoAgAiACAEIAFraiEFIAEgAGtBAmohBgJAA0AgAS0AACAAQaHVAGotAABHDQQgAEECRg0BIABBAWohACAEIAFBAWoiAUcNAAsgAyAFNgIADNgBCyADQQA2AgAgBkEBaiEBQRAMBAsgASAERgRAQZMBIQIM1wELAkACQCABLQAAQcMAaw4MAAYGBgYGBgYGBgYBBgsgAUEBaiEBQfkAIQIMvgELIAFBAWohAUH6ACECDL0BC0GSASECIAEgBEYN1QEgAygCACIAIAQgAWtqIQUgASAAa0EFaiEGAkADQCABLQAAIABBoNQAai0AAEcNAiAAQQVGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAM1gELIANBADYCACAGQQFqIQFBJAwCCyADQQA2AgAMAgsgASAERgRAQZEBIQIM1AELIAEtAABBzABHDQEgAUEBaiEBQRMLOgApIAMoAgQhACADQQA2AgQgAyAAIAEQLiIADQIMAQtBACECIANBADYCHCADIAE2AhQgA0H+HzYCECADQQY2AgwM0QELQfgAIQIMtwELIANBkAE2AhwgAyABNgIUIAMgADYCDEEAIQIMzwELQQAhAAJAIAMoAjgiAkUNACACKAJAIgJFDQAgAyACEQAAIQALIABFDQAgAEEVRg0BIANBADYCHCADIAE2AhQgA0GCDzYCECADQSA2AgxBACECDM4BC0H3ACECDLQBCyADQY8BNgIcIAMgATYCFCADQewbNgIQIANBFTYCDEEAIQIMzAELIAEgBEYEQEGPASECDMwBCwJAIAEtAABBIEYEQCABQQFqIQEMAQsgA0EANgIcIAMgATYCFCADQZsfNgIQIANBBjYCDEEAIQIMzAELQQIhAgyyAQsDQCABLQAAQSBHDQIgBCABQQFqIgFHDQALQY4BIQIMygELIAEgBEYEQEGNASECDMoBCwJAIAEtAABBCWsOBEoAAEoAC0H1ACECDLABCyADLQApQQVGBEBB9gAhAgywAQtB9AAhAgyvAQsgASAERgRAQYwBIQIMyAELIANBEDYCCCADIAE2AgQMCgsgASAERgRAQYsBIQIMxwELAkAgAS0AAEEJaw4ERwAARwALQfMAIQIMrQELIAEgBEcEQCADQRA2AgggAyABNgIEQfEAIQIMrQELQYoBIQIMxQELAkAgASAERwRAA0AgAS0AAEGg0ABqLQAAIgBBA0cEQAJAIABBAWsOAkkABAtB8AAhAgyvAQsgBCABQQFqIgFHDQALQYgBIQIMxgELQYgBIQIMxQELIANBADYCHCADIAE2AhQgA0HbIDYCECADQQc2AgxBACECDMQBCyABIARGBEBBiQEhAgzEAQsCQAJAAkAgAS0AAEGg0gBqLQAAQQFrDgNGAgABC0HyACECDKwBCyADQQA2AhwgAyABNgIUIANBtBI2AhAgA0EHNgIMQQAhAgzEAQtB6gAhAgyqAQsgASAERwRAIAFBAWohAUHvACECDKoBC0GHASECDMIBCyAEIAEiAEYEQEGGASECDMIBCyAALQAAIgFBL0YEQCAAQQFqIQFB7gAhAgypAQsgAUEJayICQRdLDQEgACEBQQEgAnRBm4CABHENQQwBCyAEIAEiAEYEQEGFASECDMEBCyAALQAAQS9HDQAgAEEBaiEBDAMLQQAhAiADQQA2AhwgAyAANgIUIANB2yA2AhAgA0EHNgIMDL8BCwJAAkACQAJAAkADQCABLQAAQaDOAGotAAAiAEEFRwRAAkACQCAAQQFrDghHBQYHCAAEAQgLQesAIQIMrQELIAFBAWohAUHtACECDKwBCyAEIAFBAWoiAUcNAAtBhAEhAgzDAQsgAUEBagwUCyADKAIEIQAgA0EANgIEIAMgACABECwiAEUNHiADQdsANgIcIAMgATYCFCADIAA2AgxBACECDMEBCyADKAIEIQAgA0EANgIEIAMgACABECwiAEUNHiADQd0ANgIcIAMgATYCFCADIAA2AgxBACECDMABCyADKAIEIQAgA0EANgIEIAMgACABECwiAEUNHiADQfoANgIcIAMgATYCFCADIAA2AgxBACECDL8BCyADQQA2AhwgAyABNgIUIANB+Q82AhAgA0EHNgIMQQAhAgy+AQsgASAERgRAQYMBIQIMvgELAkAgAS0AAEGgzgBqLQAAQQFrDgg+BAUGAAgCAwcLIAFBAWohAQtBAyECDKMBCyABQQFqDA0LQQAhAiADQQA2AhwgA0HREjYCECADQQc2AgwgAyABQQFqNgIUDLoBCyADKAIEIQAgA0EANgIEIAMgACABECwiAEUNFiADQdsANgIcIAMgATYCFCADIAA2AgxBACECDLkBCyADKAIEIQAgA0EANgIEIAMgACABECwiAEUNFiADQd0ANgIcIAMgATYCFCADIAA2AgxBACECDLgBCyADKAIEIQAgA0EANgIEIAMgACABECwiAEUNFiADQfoANgIcIAMgATYCFCADIAA2AgxBACECDLcBCyADQQA2AhwgAyABNgIUIANB+Q82AhAgA0EHNgIMQQAhAgy2AQtB7AAhAgycAQsgASAERgRAQYIBIQIMtQELIAFBAWoMAgsgASAERgRAQYEBIQIMtAELIAFBAWoMAQsgASAERg0BIAFBAWoLIQFBBCECDJgBC0GAASECDLABCwNAIAEtAABBoMwAai0AACIAQQJHBEAgAEEBRwRAQekAIQIMmQELDDELIAQgAUEBaiIBRw0AC0H/ACECDK8BCyABIARGBEBB/gAhAgyvAQsCQCABLQAAQQlrDjcvAwYvBAYGBgYGBgYGBgYGBgYGBgYGBgUGBgIGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYABgsgAUEBagshAUEFIQIMlAELIAFBAWoMBgsgAygCBCEAIANBADYCBCADIAAgARAsIgBFDQggA0HbADYCHCADIAE2AhQgAyAANgIMQQAhAgyrAQsgAygCBCEAIANBADYCBCADIAAgARAsIgBFDQggA0HdADYCHCADIAE2AhQgAyAANgIMQQAhAgyqAQsgAygCBCEAIANBADYCBCADIAAgARAsIgBFDQggA0H6ADYCHCADIAE2AhQgAyAANgIMQQAhAgypAQsgA0EANgIcIAMgATYCFCADQY0UNgIQIANBBzYCDEEAIQIMqAELAkACQAJAAkADQCABLQAAQaDKAGotAAAiAEEFRwRAAkAgAEEBaw4GLgMEBQYABgtB6AAhAgyUAQsgBCABQQFqIgFHDQALQf0AIQIMqwELIAMoAgQhACADQQA2AgQgAyAAIAEQLCIARQ0HIANB2wA2AhwgAyABNgIUIAMgADYCDEEAIQIMqgELIAMoAgQhACADQQA2AgQgAyAAIAEQLCIARQ0HIANB3QA2AhwgAyABNgIUIAMgADYCDEEAIQIMqQELIAMoAgQhACADQQA2AgQgAyAAIAEQLCIARQ0HIANB+gA2AhwgAyABNgIUIAMgADYCDEEAIQIMqAELIANBADYCHCADIAE2AhQgA0HkCDYCECADQQc2AgxBACECDKcBCyABIARGDQEgAUEBagshAUEGIQIMjAELQfwAIQIMpAELAkACQAJAAkADQCABLQAAQaDIAGotAAAiAEEFRwRAIABBAWsOBCkCAwQFCyAEIAFBAWoiAUcNAAtB+wAhAgynAQsgAygCBCEAIANBADYCBCADIAAgARAsIgBFDQMgA0HbADYCHCADIAE2AhQgAyAANgIMQQAhAgymAQsgAygCBCEAIANBADYCBCADIAAgARAsIgBFDQMgA0HdADYCHCADIAE2AhQgAyAANgIMQQAhAgylAQsgAygCBCEAIANBADYCBCADIAAgARAsIgBFDQMgA0H6ADYCHCADIAE2AhQgAyAANgIMQQAhAgykAQsgA0EANgIcIAMgATYCFCADQbwKNgIQIANBBzYCDEEAIQIMowELQc8AIQIMiQELQdEAIQIMiAELQecAIQIMhwELIAEgBEYEQEH6ACECDKABCwJAIAEtAABBCWsOBCAAACAACyABQQFqIQFB5gAhAgyGAQsgASAERgRAQfkAIQIMnwELAkAgAS0AAEEJaw4EHwAAHwALQQAhAAJAIAMoAjgiAkUNACACKAI4IgJFDQAgAyACEQAAIQALIABFBEBB4gEhAgyGAQsgAEEVRwRAIANBADYCHCADIAE2AhQgA0HJDTYCECADQRo2AgxBACECDJ8BCyADQfgANgIcIAMgATYCFCADQeoaNgIQIANBFTYCDEEAIQIMngELIAEgBEcEQCADQQ02AgggAyABNgIEQeQAIQIMhQELQfcAIQIMnQELIAEgBEYEQEH2ACECDJ0BCwJAAkACQCABLQAAQcgAaw4LAAELCwsLCwsLCwILCyABQQFqIQFB3QAhAgyFAQsgAUEBaiEBQeAAIQIMhAELIAFBAWohAUHjACECDIMBC0H1ACECIAEgBEYNmwEgAygCACIAIAQgAWtqIQUgASAAa0ECaiEGAkADQCABLQAAIABBtdUAai0AAEcNCCAAQQJGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAMnAELIAMoAgQhACADQgA3AwAgAyAAIAZBAWoiARArIgAEQCADQfQANgIcIAMgATYCFCADIAA2AgxBACECDJwBC0HiACECDIIBC0EAIQACQCADKAI4IgJFDQAgAigCNCICRQ0AIAMgAhEAACEACwJAIAAEQCAAQRVGDQEgA0EANgIcIAMgATYCFCADQeoNNgIQIANBJjYCDEEAIQIMnAELQeEAIQIMggELIANB8wA2AhwgAyABNgIUIANBgBs2AhAgA0EVNgIMQQAhAgyaAQsgAy0AKSIAQSNrQQtJDQkCQCAAQQZLDQBBASAAdEHKAHFFDQAMCgtBACECIANBADYCHCADIAE2AhQgA0HtCTYCECADQQg2AgwMmQELQfIAIQIgASAERg2YASADKAIAIgAgBCABa2ohBSABIABrQQFqIQYCQANAIAEtAAAgAEGz1QBqLQAARw0FIABBAUYNASAAQQFqIQAgBCABQQFqIgFHDQALIAMgBTYCAAyZAQsgAygCBCEAIANCADcDACADIAAgBkEBaiIBECsiAARAIANB8QA2AhwgAyABNgIUIAMgADYCDEEAIQIMmQELQd8AIQIMfwtBACEAAkAgAygCOCICRQ0AIAIoAjQiAkUNACADIAIRAAAhAAsCQCAABEAgAEEVRg0BIANBADYCHCADIAE2AhQgA0HqDTYCECADQSY2AgxBACECDJkBC0HeACECDH8LIANB8AA2AhwgAyABNgIUIANBgBs2AhAgA0EVNgIMQQAhAgyXAQsgAy0AKUEhRg0GIANBADYCHCADIAE2AhQgA0GRCjYCECADQQg2AgxBACECDJYBC0HvACECIAEgBEYNlQEgAygCACIAIAQgAWtqIQUgASAAa0ECaiEGAkADQCABLQAAIABBsNUAai0AAEcNAiAAQQJGDQEgAEEBaiEAIAQgAUEBaiIBRw0ACyADIAU2AgAMlgELIAMoAgQhACADQgA3AwAgAyAAIAZBAWoiARArIgBFDQIgA0HtADYCHCADIAE2AhQgAyAANgIMQQAhAgyVAQsgA0EANgIACyADKAIEIQAgA0EANgIEIAMgACABECsiAEUNgAEgA0HuADYCHCADIAE2AhQgAyAANgIMQQAhAgyTAQtB3AAhAgx5C0EAIQACQCADKAI4IgJFDQAgAigCNCICRQ0AIAMgAhEAACEACwJAIAAEQCAAQRVGDQEgA0EANgIcIAMgATYCFCADQeoNNgIQIANBJjYCDEEAIQIMkwELQdsAIQIMeQsgA0HsADYCHCADIAE2AhQgA0GAGzYCECADQRU2AgxBACECDJEBCyADLQApIgBBI0kNACAAQS5GDQAgA0EANgIcIAMgATYCFCADQckJNgIQIANBCDYCDEEAIQIMkAELQdoAIQIMdgsgASAERgRAQesAIQIMjwELAkAgAS0AAEEvRgRAIAFBAWohAQwBCyAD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ciBIVFRQL3gueCByZXF1ZXN0AEludmFsaWQgbWV0aG9kIGZvciBSVFNQL3gueCByZXF1ZXN0AEV4cGVjdGVkIFNPVVJDRSBtZXRob2QgZm9yIElDRS94LnggcmVxdWVzdABJbnZhbGlkIGNoYXIgaW4gdXJsIGZyYWdtZW50IHN0YXJ0AEV4cGVjdGVkIGRvdABTcGFuIGNhbGxiYWNrIGVycm9yIGluIG9uX3N0YXR1cwBJbnZhbGlkIHJlc3BvbnNlIHN0YXR1cwBFeHBlY3RlZCBMRiBhZnRlciBoZWFkZXJzAEludmFsaWQgY2hhcmFjdGVyIGluIGNodW5rIGV4dGVuc2lvbnMAVXNlciBjYWxsYmFjayBlcnJvcgBgb25fcmVzZXRgIGNhbGxiYWNrIGVycm9yAGBvbl9jaHVua19oZWFkZXJgIGNhbGxiYWNrIGVycm9yAGBvbl9tZXNzYWdlX2JlZ2luYCBjYWxsYmFjayBlcnJvcgBgb25fY2h1bmtfZXh0ZW5zaW9uX3ZhbHVlYCBjYWxsYmFjayBlcnJvcgBgb25fc3RhdHVzX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fdmVyc2lvbl9jb21wbGV0ZWAgY2FsbGJhY2sgZXJyb3IAYG9uX3VybF9jb21wbGV0ZWAgY2FsbGJhY2sgZXJyb3IAYG9uX3Byb3RvY29sX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fY2h1bmtfY29tcGxldGVgIGNhbGxiYWNrIGVycm9yAGBvbl9oZWFkZXJfdmFsdWVfY29tcGxldGVgIGNhbGxiYWNrIGVycm9yAGBvbl9tZXNzYWdlX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fbWV0aG9kX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25faGVhZGVyX2ZpZWxkX2NvbXBsZXRlYCBjYWxsYmFjayBlcnJvcgBgb25fY2h1bmtfZXh0ZW5zaW9uX25hbWVgIGNhbGxiYWNrIGVycm9yAFVuZXhwZWN0ZWQgY2hhciBpbiB1cmwgc2VydmVyAEludmFsaWQgaGVhZGVyIHZhbHVlIGNoYXIASW52YWxpZCBoZWFkZXIgZmllbGQgY2hhcgBTcGFuIGNhbGxiYWNrIGVycm9yIGluIG9uX3ZlcnNpb24ASW52YWxpZCBtaW5vciB2ZXJzaW9uAEludmFsaWQgbWFqb3IgdmVyc2lvbgBFeHBlY3RlZCBzcGFjZSBhZnRlciB2ZXJzaW9uAEV4cGVjdGVkIENSTEYgYWZ0ZXIgdmVyc2lvbgBJbnZhbGlkIEhUVFAgdmVyc2lvbgBJbnZhbGlkIGhlYWRlciB0b2tlbgBTcGFuIGNhbGxiYWNrIGVycm9yIGluIG9uX3VybABJbnZhbGlkIGNoYXJhY3RlcnMgaW4gdXJsAFVuZXhwZWN0ZWQgc3RhcnQgY2hhciBpbiB1cmwARG91YmxlIEAgaW4gdXJsAFNwYW4gY2FsbGJhY2sgZXJyb3IgaW4gb25fcHJvdG9jb2wARW1wdHkgQ29udGVudC1MZW5ndGgASW52YWxpZCBjaGFyYWN0ZXIgaW4gQ29udGVudC1MZW5ndGgAVHJhbnNmZXItRW5jb2RpbmcgY2FuJ3QgYmUgcHJlc2VudCB3aXRoIENvbnRlbnQtTGVuZ3RoAER1cGxpY2F0ZSBDb250ZW50LUxlbmd0aABJbnZhbGlkIGNoYXIgaW4gdXJsIHBhdGgAQ29udGVudC1MZW5ndGggY2FuJ3QgYmUgcHJlc2VudCB3aXRoIFRyYW5zZmVyLUVuY29kaW5nAE1pc3NpbmcgZXhwZWN0ZWQgQ1IgYWZ0ZXIgY2h1bmsgc2l6ZQBFeHBlY3RlZCBMRiBhZnRlciBjaHVuayBzaXplAEludmFsaWQgY2hhcmFjdGVyIGluIGNodW5rIHNpemUAU3BhbiBjYWxsYmFjayBlcnJvciBpbiBvbl9oZWFkZXJfdmFsdWUAU3BhbiBjYWxsYmFjayBlcnJvciBpbiBvbl9jaHVua19leHRlbnNpb25fdmFsdWUASW52YWxpZCBjaGFyYWN0ZXIgaW4gY2h1bmsgZXh0ZW5zaW9ucyB2YWx1ZQBVbmV4cGVjdGVkIHdoaXRlc3BhY2UgYWZ0ZXIgaGVhZGVyIHZhbHVlAE1pc3NpbmcgZXhwZWN0ZWQgQ1IgYWZ0ZXIgaGVhZGVyIHZhbHVlAE1pc3NpbmcgZXhwZWN0ZWQgTEYgYWZ0ZXIgaGVhZGVyIHZhbHVlAEludmFsaWQgYFRyYW5zZmVyLUVuY29kaW5nYCBoZWFkZXIgdmFsdWUATWlzc2luZyBleHBlY3RlZCBDUiBhZnRlciBjaHVuayBleHRlbnNpb24gdmFsdWUASW52YWxpZCBjaGFyYWN0ZXIgaW4gY2h1bmsgZXh0ZW5zaW9ucyBxdW90ZSB2YWx1ZQBJbnZhbGlkIHF1b3RlZC1wYWlyIGluIGNodW5rIGV4dGVuc2lvbnMgcXVvdGVkIHZhbHVlAEludmFsaWQgY2hhcmFjdGVyIGluIGNodW5rIGV4dGVuc2lvbnMgcXVvdGVkIHZhbHVlAFBhdXNlZCBieSBvbl9oZWFkZXJzX2NvbXBsZXRlAEludmFsaWQgRU9GIHN0YXRlAG9uX3Jlc2V0IHBhdXNlAG9uX2NodW5rX2hlYWRlciBwYXVzZQBvbl9tZXNzYWdlX2JlZ2luIHBhdXNlAG9uX2NodW5rX2V4dGVuc2lvbl92YWx1ZSBwYXVzZQBvbl9zdGF0dXNfY29tcGxldGUgcGF1c2UAb25fdmVyc2lvbl9jb21wbGV0ZSBwYXVzZQBvbl91cmxfY29tcGxldGUgcGF1c2UAb25fcHJvdG9jb2xfY29tcGxldGUgcGF1c2UAb25fY2h1bmtfY29tcGxldGUgcGF1c2UAb25faGVhZGVyX3ZhbHVlX2NvbXBsZXRlIHBhdXNlAG9uX21lc3NhZ2VfY29tcGxldGUgcGF1c2UAb25fbWV0aG9kX2NvbXBsZXRlIHBhdXNlAG9uX2hlYWRlcl9maWVsZF9jb21wbGV0ZSBwYXVzZQBvbl9jaHVua19leHRlbnNpb25fbmFtZSBwYXVzZQBVbmV4cGVjdGVkIHNwYWNlIGFmdGVyIHN0YXJ0IGxpbmUATWlzc2luZyBleHBlY3RlZCBDUiBhZnRlciByZXNwb25zZSBsaW5lAFNwYW4gY2FsbGJhY2sgZXJyb3IgaW4gb25fY2h1bmtfZXh0ZW5zaW9uX25hbWUASW52YWxpZCBjaGFyYWN0ZXIgaW4gY2h1bmsgZXh0ZW5zaW9ucyBuYW1lAE1pc3NpbmcgZXhwZWN0ZWQgQ1IgYWZ0ZXIgY2h1bmsgZXh0ZW5zaW9uIG5hbWUASW52YWxpZCBzdGF0dXMgY29kZQBQYXVzZSBvbiBDT05ORUNUL1VwZ3JhZGUAUGF1c2Ugb24gUFJJL1VwZ3JhZGUARXhwZWN0ZWQgSFRUUC8yIENvbm5lY3Rpb24gUHJlZmFjZQBTcGFuIGNhbGxiYWNrIGVycm9yIGluIG9uX21ldGhvZABFeHBlY3RlZCBzcGFjZSBhZnRlciBtZXRob2QAU3BhbiBjYWxsYmFjayBlcnJvciBpbiBvbl9oZWFkZXJfZmllbGQAUGF1c2VkAEludmFsaWQgd29yZCBlbmNvdW50ZXJlZABJbnZhbGlkIG1ldGhvZCBlbmNvdW50ZXJlZABNaXNzaW5nIGV4cGVjdGVkIENSIGFmdGVyIGNodW5rIGRhdGEARXhwZWN0ZWQgTEYgYWZ0ZXIgY2h1bmsgZGF0YQBVbmV4cGVjdGVkIGNoYXIgaW4gdXJsIHNjaGVtYQBSZXF1ZXN0IGhhcyBpbnZhbGlkIGBUcmFuc2Zlci1FbmNvZGluZ2AARGF0YSBhZnRlciBgQ29ubmVjdGlvbjogY2xvc2VgAFNXSVRDSF9QUk9YWQBVU0VfUFJPWFkATUtBQ1RJVklUWQBVTlBST0NFU1NBQkxFX0VOVElUWQBRVUVSWQBDT1BZAE1PVkVEX1BFUk1BTkVOVExZAFRPT19FQVJMWQBOT1RJRlkARkFJTEVEX0RFUEVOREVOQ1kAQkFEX0dBVEVXQVkAUExBWQBQVVQAQ0hFQ0tPVVQAR0FURVdBWV9USU1FT1VUAFJFUVVFU1RfVElNRU9VVABORVRXT1JLX0NPTk5FQ1RfVElNRU9VVABDT05ORUNUSU9OX1RJTUVPVVQATE9HSU5fVElNRU9VVABORVRXT1JLX1JFQURfVElNRU9VVABQT1NUAE1JU0RJUkVDVEVEX1JFUVVFU1QAQ0xJRU5UX0NMT1NFRF9SRVFVRVNUAENMSUVOVF9DTE9TRURfTE9BRF9CQUxBTkNFRF9SRVFVRVNUAEJBRF9SRVFVRVNUAEhUVFBfUkVRVUVTVF9TRU5UX1RPX0hUVFBTX1BPUlQAUkVQT1JUAElNX0FfVEVBUE9UAFJFU0VUX0NPTlRFTlQATk9fQ09OVEVOVABQQVJUSUFMX0NPTlRFTlQASFBFX0lOVkFMSURfQ09OU1RBTlQASFBFX0NCX1JFU0VUAEdFVABIUEVfU1RSSUNUAENPTkZMSUNUAFRFTVBPUkFSWV9SRURJUkVDVABQRVJNQU5FTlRfUkVESVJFQ1QAQ09OTkVDVABNVUxUSV9TVEFUVVMASFBFX0lOVkFMSURfU1RBVFVTAFRPT19NQU5ZX1JFUVVFU1RTAEVBUkxZX0hJTlRTAFVOQVZBSUxBQkxFX0ZPUl9MRUdBTF9SRUFTT05TAE9QVElPTlMAU1dJVENISU5HX1BST1RPQ09MUwBWQVJJQU5UX0FMU09fTkVHT1RJQVRFUwBNVUxUSVBMRV9DSE9JQ0VTAElOVEVSTkFMX1NFUlZFUl9FUlJPUgBXRUJfU0VSVkVSX1VOS05PV05fRVJST1IAUkFJTEdVTl9FUlJPUgBJREVOVElUWV9QUk9WSURFUl9BVVRIRU5USUNBVElPTl9FUlJPUgBTU0xfQ0VSVElGSUNBVEVfRVJST1IASU5WQUxJRF9YX0ZPUldBUkRFRF9GT1IAU0VUX1BBUkFNRVRFUgBHRVRfUEFSQU1FVEVSAEhQRV9VU0VSAFNFRV9PVEhFUgBIUEVfQ0JfQ0hVTktfSEVBREVSAEV4cGVjdGVkIExGIGFmdGVyIENSAE1LQ0FMRU5EQVIAU0VUVVAAV0VCX1NFUlZFUl9JU19ET1dOAFRFQVJET1dOAEhQRV9DTE9TRURfQ09OTkVDVElPTgBIRVVSSVNUSUNfRVhQSVJBVElPTgBESVNDT05ORUNURURfT1BFUkFUSU9OAE5PTl9BVVRIT1JJVEFUSVZFX0lORk9STUFUSU9OAEhQRV9JTlZBTElEX1ZFUlNJT04ASFBFX0NCX01FU1NBR0VfQkVHSU4AU0lURV9JU19GUk9aRU4ASFBFX0lOVkFMSURfSEVBREVSX1RPS0VOAElOVkFMSURfVE9LRU4ARk9SQklEREVOAEVOSEFOQ0VfWU9VUl9DQUxNAEhQRV9JTlZBTElEX1VSTABCTE9DS0VEX0JZX1BBUkVOVEFMX0NPTlRST0wATUtDT0wAQUNMAEhQRV9JTlRFUk5BTABSRVFVRVNUX0hFQURFUl9GSUVMRFNfVE9PX0xBUkdFX1VOT0ZGSUNJQUwASFBFX09LAFVOTElOSwBVTkxPQ0sAUFJJAFJFVFJZX1dJVEgASFBFX0lOVkFMSURfQ09OVEVOVF9MRU5HVEgASFBFX1VORVhQRUNURURfQ09OVEVOVF9MRU5HVEgARkxVU0gAUFJPUFBBVENIAE0tU0VBUkNIAFVSSV9UT09fTE9ORwBQUk9DRVNTSU5HAE1JU0NFTExBTkVPVVNfUEVSU0lTVEVOVF9XQVJOSU5HAE1JU0NFTExBTkVPVVNfV0FSTklORwBIUEVfSU5WQUxJRF9UUkFOU0ZFUl9FTkNPRElORwBFeHBlY3RlZCBDUkxGAEhQRV9JTlZBTElEX0NIVU5LX1NJWkUATU9WRQBDT05USU5VRQBIUEVfQ0JfU1RBVFVTX0NPTVBMRVRFAEhQRV9DQl9IRUFERVJTX0NPTVBMRVRFAEhQRV9DQl9WRVJTSU9OX0NPTVBMRVRFAEhQRV9DQl9VUkxfQ09NUExFVEUASFBFX0NCX1BST1RPQ09MX0NPTVBMRVRFAEhQRV9DQl9DSFVOS19DT01QTEVURQBIUEVfQ0JfSEVBREVSX1ZBTFVFX0NPTVBMRVRFAEhQRV9DQl9DSFVOS19FWFRFTlNJT05fVkFMVUVfQ09NUExFVEUASFBFX0NCX0NIVU5LX0VYVEVOU0lPTl9OQU1FX0NPTVBMRVRFAEhQRV9DQl9NRVNTQUdFX0NPTVBMRVRFAEhQRV9DQl9NRVRIT0RfQ09NUExFVEUASFBFX0NCX0hFQURFUl9GSUVMRF9DT01QTEVURQBERUxFVEUASFBFX0lOVkFMSURfRU9GX1NUQVRFAElOVkFMSURfU1NMX0NFUlRJRklDQVRFAFBBVVNFAE5PX1JFU1BPTlNFAFVOU1VQUE9SVEVEX01FRElBX1RZUEUAR09ORQBOT1RfQUNDRVBUQUJMRQBTRVJWSUNFX1VOQVZBSUxBQkxFAFJBTkdFX05PVF9TQVRJU0ZJQUJMRQBPUklHSU5fSVNfVU5SRUFDSEFCTEUAUkVTUE9OU0VfSVNfU1RBTEUAUFVSR0UATUVSR0UAUkVRVUVTVF9IRUFERVJfRklFTERTX1RPT19MQVJHRQBSRVFVRVNUX0hFQURFUl9UT09fTEFSR0UAUEFZTE9BRF9UT09fTEFSR0UASU5TVUZGSUNJRU5UX1NUT1JBR0UASFBFX1BBVVNFRF9VUEdSQURFAEhQRV9QQVVTRURfSDJfVVBHUkFERQBTT1VSQ0UAQU5OT1VOQ0UAVFJBQ0UASFBFX1VORVhQRUNURURfU1BBQ0UAREVTQ1JJQkUAVU5TVUJTQ1JJQkUAUkVDT1JEAEhQRV9JTlZBTElEX01FVEhPRABOT1RfRk9VTkQAUFJPUEZJTkQAVU5CSU5EAFJFQklORABVTkFVVEhPUklaRUQATUVUSE9EX05PVF9BTExPV0VEAEhUVFBfVkVSU0lPTl9OT1RfU1VQUE9SVEVEAEFMUkVBRFlfUkVQT1JURUQAQUNDRVBURUQATk9UX0lNUExFTUVOVEVEAExPT1BfREVURUNURUQASFBFX0NSX0VYUEVDVEVEAEhQRV9MRl9FWFBFQ1RFRABDUkVBVEVEAElNX1VTRUQASFBFX1BBVVNFRABUSU1FT1VUX09DQ1VSRUQAUEFZTUVOVF9SRVFVSVJFRABQUkVDT05ESVRJT05fUkVRVUlSRUQAUFJPWFlfQVVUSEVOVElDQVRJT05fUkVRVUlSRUQATkVUV09SS19BVVRIRU5USUNBVElPTl9SRVFVSVJFRABMRU5HVEhfUkVRVUlSRUQAU1NMX0NFUlRJRklDQVRFX1JFUVVJUkVEAFVQR1JBREVfUkVRVUlSRUQAUEFHRV9FWFBJUkVEAFBSRUNPTkRJVElPTl9GQUlMRUQARVhQRUNUQVRJT05fRkFJTEVEAFJFVkFMSURBVElPTl9GQUlMRUQAU1NMX0hBTkRTSEFLRV9GQUlMRUQATE9DS0VEAFRSQU5TRk9STUFUSU9OX0FQUExJRUQATk9UX01PRElGSUVEAE5PVF9FWFRFTkRFRABCQU5EV0lEVEhfTElNSVRfRVhDRUVERUQAU0lURV9JU19PVkVSTE9BREVEAEhFQUQARXhwZWN0ZWQgSFRUUC8sIFJUU1AvIG9yIElDRS8A5xUAAK8VAACkEgAAkhoAACYWAACeFAAA2xkAAHkVAAB+EgAA/hQAADYVAAALFgAA2BYAAPMSAABCGAAArBYAABIVAAAUFwAA7xcAAEgUAABxFwAAshoAAGsZAAB+GQAANRQAAIIaAABEFwAA/RYAAB4YAACHFwAAqhkAAJMSAAAHGAAALBcAAMoXAACkFwAA5xUAAOcVAABYFwAAOxgAAKASAAAtHAAAwxEAAEgRAADeEgAAQhMAAKQZAAD9EAAA9xUAAKUVAADvFgAA+BkAAEoWAABWFgAA9RUAAAoaAAAIGgAAARoAAKsVAABCEgAA1xAAAEwRAAAFGQAAVBYAAB4RAADKGQAAyBkAAE4WAAD/GAAAcRQAAPAVAADuFQAAlBkAAPwVAAC/GQAAmxkAAHwUAABDEQAAcBgAAJUUAAAnFAAAGRQAANUSAADUGQAARBYAAPcQAEG5OwsBAQBB0DsL4AEBAQIBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQBBuj0LBAEAAAIAQdE9C14DBAMDAwMDAAADAwADAwADAwMDAwMDAwMDAAUAAAAAAAMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAAAAAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAAwADAEG6PwsEAQAAAgBB0T8LXgMAAwMDAwMAAAMDAAMDAAMDAwMDAwMDAwMABAAFAAAAAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAAAADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwADAAMAQbDBAAsNbG9zZWVlcC1hbGl2ZQBBycEACwEBAEHgwQAL4AEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQBBycMACwEBAEHgwwAL5wEBAQEBAQEBAQEBAQECAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAWNodW5rZWQAQfHFAAteAQABAQEBAQAAAQEAAQEAAQEBAQEBAQEBAQAAAAAAAAABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQAAAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAAEAAQBB0McACyFlY3Rpb25lbnQtbGVuZ3Rob25yb3h5LWNvbm5lY3Rpb24AQYDIAAsgcmFuc2Zlci1lbmNvZGluZ3BncmFkZQ0KDQpTTQ0KDQoAQanIAAsFAQIAAQMAQcDIAAtfBAUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUAQanKAAsFAQIAAQMAQcDKAAtfBAUFBgUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUAQanMAAsEAQAAAQBBwcwAC14CAgACAgICAgICAgICAgICAgICAgICAgICAgICAgIAAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAEGpzgALBQECAAEDAEHAzgALXwQFAAAFBQUFBQUFBQUFBQYFBQUFBQUFBQUFBQUABQAHCAUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQAFAAUABQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUAAAAFAEGp0AALBQEBAAEBAEHA0AALAQEAQdrQAAtBAgAAAAAAAAMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAAAAAAAAAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAQanSAAsFAQEAAQEAQcDSAAsBAQBBytIACwYCAAAAAAIAQeHSAAs6AwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMAAAAAAAADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwBBoNQAC50BTk9VTkNFRUNLT1VUTkVDVEVURUNSSUJFTFVTSEVURUFEU0VBUkNIUkdFQ1RJVklUWUxFTkRBUlZFT1RJRllQVElPTlNDSFNFQVlTVEFUQ0hHRVVFUllPUkRJUkVDVE9SVFJDSFBBUkFNRVRFUlVSQ0VCU0NSSUJFQVJET1dOQUNFSU5ETktDS1VCU0NSSUJFVFRQQ0VUU1BBRFRQLw==`, `base64`) });
})), x = /* @__PURE__ */ c$2(((e, t) => {
	let n = [
		`GET`,
		`HEAD`,
		`POST`
	], r = new Set(n), i = [
		101,
		204,
		205,
		304
	], a = [
		301,
		302,
		303,
		307,
		308
	], o = new Set(a), s = /* @__PURE__ */ `1.7.9.11.13.15.17.19.20.21.22.23.25.37.42.43.53.69.77.79.87.95.101.102.103.104.109.110.111.113.115.117.119.123.135.137.139.143.161.179.389.427.465.512.513.514.515.526.530.531.532.540.548.554.556.563.587.601.636.989.990.993.995.1719.1720.1723.2049.3659.4045.4190.5060.5061.6000.6566.6665.6666.6667.6668.6669.6679.6697.10080`.split(`.`), c = new Set(s), l = [
		`no-referrer`,
		`no-referrer-when-downgrade`,
		`same-origin`,
		`origin`,
		`strict-origin`,
		`origin-when-cross-origin`,
		`strict-origin-when-cross-origin`,
		`unsafe-url`
	], u = [``, ...l], d = new Set(l), f = [
		`follow`,
		`manual`,
		`error`
	], p = [
		`GET`,
		`HEAD`,
		`OPTIONS`,
		`TRACE`
	], m = new Set(p), h = [
		`navigate`,
		`same-origin`,
		`no-cors`,
		`cors`
	], g = [
		`omit`,
		`same-origin`,
		`include`
	], _ = [
		`default`,
		`no-store`,
		`reload`,
		`no-cache`,
		`force-cache`,
		`only-if-cached`
	], v = [
		`content-encoding`,
		`content-language`,
		`content-location`,
		`content-type`,
		`content-length`
	], y = [`half`], b = [
		`CONNECT`,
		`TRACE`,
		`TRACK`
	], x = new Set(b), S = [
		`audio`,
		`audioworklet`,
		`font`,
		`image`,
		`manifest`,
		`paintworklet`,
		`script`,
		`style`,
		`track`,
		`video`,
		`xslt`,
		``
	];
	t.exports = {
		subresource: S,
		forbiddenMethods: b,
		requestBodyHeader: v,
		referrerPolicy: u,
		requestRedirect: f,
		requestMode: h,
		requestCredentials: g,
		requestCache: _,
		redirectStatus: a,
		corsSafeListedMethods: n,
		nullBodyStatus: i,
		safeMethods: p,
		badPorts: s,
		requestDuplex: y,
		subresourceSet: new Set(S),
		badPortsSet: c,
		redirectStatusSet: o,
		corsSafeListedMethodsSet: r,
		safeMethodsSet: m,
		forbiddenMethodsSet: x,
		referrerPolicyTokens: d
	};
})), S = /* @__PURE__ */ c$2(((e, t) => {
	let n = Symbol.for(`undici.globalOrigin.1`);
	t.exports = {
		getGlobalOrigin: function() {
			return globalThis[n];
		},
		setGlobalOrigin: function(e) {
			if (e === void 0) {
				Object.defineProperty(globalThis, n, {
					value: void 0,
					writable: !0,
					enumerable: !1,
					configurable: !1
				});
				return;
			}
			let t = new URL(e);
			if (t.protocol !== `http:` && t.protocol !== `https:`) throw TypeError(`Only http & https urls are allowed, received ${t.protocol}`);
			Object.defineProperty(globalThis, n, {
				value: t,
				writable: !0,
				enumerable: !1,
				configurable: !1
			});
		}
	};
})), C = /* @__PURE__ */ c$2(((e, t) => {
	let n = new TextDecoder();
	t.exports = { utf8DecodeBytes: function(e) {
		return e.length === 0 ? `` : (e[0] === 239 && e[1] === 187 && e[2] === 191 && (e = e.subarray(3)), n.decode(e));
	} };
})), w = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { utf8DecodeBytes: i } = C(), a = /[\u0009\u000A\u000C\u000D\u0020]/g, o = /[^\x00-\x7F]/;
	function s(e) {
		return e === 9 || e === 10 || e === 12 || e === 13 || e === 32;
	}
	let c = /[^\x00-\xFF]/;
	function l(e, t, n, r) {
		let i = 0, a = e.length - 1;
		if (t) for (; i < e.length && r(e.charCodeAt(i));) i++;
		if (n) for (; a > 0 && r(e.charCodeAt(a));) a--;
		return i === 0 && a === e.length - 1 ? e : e.slice(i, a + 1);
	}
	t.exports = {
		asciiLowercase: function(e) {
			return o.test(e) ? e.replace(/[A-Z]+/g, (e) => e.toLowerCase()) : e.toLowerCase();
		},
		collectASequenceOfCodePoints: function(e, t, n) {
			let r = ``;
			for (; n.position < t.length && e(t[n.position]);) r += t[n.position], n.position++;
			return r;
		},
		collectASequenceOfCodePointsFast: function(e, t, n) {
			let r = t.indexOf(e, n.position), i = n.position;
			return r === -1 ? (n.position = t.length, t.slice(i)) : (n.position = r, t.slice(i, n.position));
		},
		forgivingBase64: function(e) {
			e = e.replace(a, ``);
			let t = e.length;
			if (t % 4 == 0 && e.charCodeAt(t - 1) === 61 && (--t, e.charCodeAt(t - 1) === 61 && --t), t % 4 == 1 || /[^+/0-9A-Za-z]/.test(e.length === t ? e : e.substring(0, t))) return `failure`;
			let n = Buffer.from(e, `base64`);
			return new Uint8Array(n.buffer, n.byteOffset, n.byteLength);
		},
		isASCIIWhitespace: s,
		isomorphicDecode: function(e) {
			let t = e.length;
			if (65535 > t) return String.fromCharCode.apply(null, e);
			let n = ``, r = 0, i = 65535;
			for (; r < t;) r + i > t && (i = t - r), n += String.fromCharCode.apply(null, e.subarray(r, r += i));
			return n;
		},
		isomorphicEncode: function(e) {
			return r(!c.test(e)), e;
		},
		parseJSONFromBytes: function(e) {
			return JSON.parse(i(e));
		},
		removeASCIIWhitespace: function(e, t = !0, n = !0) {
			return l(e, t, n, s);
		},
		removeChars: l,
		serializeJavascriptValueToJSONString: function(e) {
			let t = JSON.stringify(e);
			if (t === void 0) throw TypeError(`Value is not JSON serializable`);
			return r(typeof t == `string`), t;
		}
	};
})), T = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { forgivingBase64: i, collectASequenceOfCodePoints: a, collectASequenceOfCodePointsFast: o, isomorphicDecode: s, removeASCIIWhitespace: c, removeChars: l } = w(), u = new TextEncoder(), d = /^[-!#$%&'*+.^_|~A-Za-z0-9]+$/u, f = /[\u000A\u000D\u0009\u0020]/u, p = /^[\u0009\u0020-\u007E\u0080-\u00FF]+$/u;
	function m(e, t = !1) {
		if (!t) return e.href;
		let n = e.href, r = e.hash.length, i = r === 0 ? n : n.substring(0, n.length - r);
		return !r && n.endsWith(`#`) ? i.slice(0, -1) : i;
	}
	function h(e) {
		return function(e) {
			let t = e.length, n = new Uint8Array(t), r = 0, i = 0;
			for (; i < t;) {
				let t = e[i];
				t === 37 ? t === 37 && !(g(e[i + 1]) && g(e[i + 2])) ? n[r++] = 37 : (n[r++] = _(e[i + 1]) << 4 | _(e[i + 2]), i += 2) : n[r++] = t, ++i;
			}
			return t === r ? n : n.subarray(0, r);
		}(u.encode(e));
	}
	function g(e) {
		return e >= 48 && e <= 57 || e >= 65 && e <= 70 || e >= 97 && e <= 102;
	}
	function _(e) {
		return e >= 48 && e <= 57 ? e - 48 : (e & 223) - 55;
	}
	function v(e) {
		e = x(e, !0, !0);
		let t = { position: 0 }, n = o(`/`, e, t);
		if (n.length === 0 || !d.test(n) || t.position >= e.length) return `failure`;
		t.position++;
		let r = o(`;`, e, t);
		if ((r = x(r, !1, !0)).length === 0 || !d.test(r)) return `failure`;
		let i = n.toLowerCase(), s = r.toLowerCase(), c = {
			type: i,
			subtype: s,
			parameters: /* @__PURE__ */ new Map(),
			essence: `${i}/${s}`
		};
		for (; t.position < e.length;) {
			t.position++, a((e) => f.test(e), e, t);
			let n = a((e) => e !== `;` && e !== `=`, e, t);
			if (n = n.toLowerCase(), t.position < e.length) {
				if (e[t.position] === `;`) continue;
				t.position++;
			}
			if (t.position >= e.length) break;
			let r = null;
			if (e[t.position] === `"`) r = y(e, t, !0), o(`;`, e, t);
			else if (r = o(`;`, e, t), r = x(r, !1, !0), r.length === 0) continue;
			n.length !== 0 && d.test(n) && (r.length === 0 || p.test(r)) && !c.parameters.has(n) && c.parameters.set(n, r);
		}
		return c;
	}
	function y(e, t, n = !1) {
		let i = t.position, o = ``;
		for (r(e[t.position] === `"`), t.position++; o += a((e) => e !== `"` && e !== `\\`, e, t), !(t.position >= e.length);) {
			let n = e[t.position];
			if (t.position++, n === `\\`) {
				if (t.position >= e.length) {
					o += `\\`;
					break;
				}
				o += e[t.position], t.position++;
			} else {
				r(n === `"`);
				break;
			}
		}
		return n ? o : e.slice(i, t.position);
	}
	function b(e) {
		return e === 13 || e === 10 || e === 9 || e === 32;
	}
	function x(e, t = !0, n = !0) {
		return l(e, t, n, b);
	}
	t.exports = {
		dataURLProcessor: function(e) {
			r(e.protocol === `data:`);
			let t = m(e, !0);
			t = t.slice(5);
			let n = { position: 0 }, a = o(`,`, t, n), l = a.length;
			if (a = c(a, !0, !0), n.position >= t.length) return `failure`;
			n.position++;
			let u = h(t.slice(l + 1));
			if (/;(?:\u0020*)base64$/iu.test(a)) {
				let e = s(u);
				if ((u = i(e)) === `failure`) return `failure`;
				a = a.slice(0, -6), a = a.replace(/(\u0020+)$/u, ``), a = a.slice(0, -1);
			}
			a.startsWith(`;`) && (a = `text/plain` + a);
			let d = v(a);
			return d === `failure` && (d = v(`text/plain;charset=US-ASCII`)), {
				mimeType: d,
				body: u
			};
		},
		URLSerializer: m,
		stringPercentDecode: h,
		parseMIMEType: v,
		collectAnHTTPQuotedString: y,
		serializeAMimeType: function(e) {
			r(e !== `failure`);
			let { parameters: t, essence: n } = e, i = n;
			for (let [e, n] of t.entries()) i += `;`, i += e, i += `=`, d.test(n) || (n = n.replace(/[\\"]/gu, `\\$&`), n = `"` + n, n += `"`), i += n;
			return i;
		},
		removeHTTPWhitespace: x,
		minimizeSupportedMimeType: function(e) {
			switch (e.essence) {
				case `application/ecmascript`:
				case `application/javascript`:
				case `application/x-ecmascript`:
				case `application/x-javascript`:
				case `text/ecmascript`:
				case `text/javascript`:
				case `text/javascript1.0`:
				case `text/javascript1.1`:
				case `text/javascript1.2`:
				case `text/javascript1.3`:
				case `text/javascript1.4`:
				case `text/javascript1.5`:
				case `text/jscript`:
				case `text/livescript`:
				case `text/x-ecmascript`:
				case `text/x-javascript`: return `text/javascript`;
				case `application/json`:
				case `text/json`: return `application/json`;
				case `image/svg+xml`: return `image/svg+xml`;
				case `text/xml`:
				case `application/xml`: return `application/xml`;
			}
			return e.subtype.endsWith(`+json`) ? `application/json` : e.subtype.endsWith(`+xml`) ? `application/xml` : ``;
		},
		HTTP_TOKEN_CODEPOINTS: d
	};
})), E = /* @__PURE__ */ c$2(((e, t) => {
	let r = {
		__proto__: null,
		"node:crypto": () => (/* @__PURE__ */ n())(`node:crypto`),
		"node:sqlite": () => (/* @__PURE__ */ n())(`node:sqlite`),
		"node:worker_threads": () => (/* @__PURE__ */ n())(`node:worker_threads`),
		"node:zlib": () => (/* @__PURE__ */ n())(`node:zlib`)
	}, i = [`markAsUncloneable`, `zstd`], a = {
		markAsUncloneable: [`node:worker_threads`, `markAsUncloneable`],
		zstd: [`node:zlib`, `createZstdDecompress`]
	}, o = [`crypto`, `sqlite`], s = [...o, ...i], c = new class {
		#e = /* @__PURE__ */ new Map();
		clear() {
			this.#e.clear();
		}
		has(e) {
			return this.#e.get(e) ?? this.#t(e);
		}
		set(e, t) {
			if (s.includes(e) === !1) throw TypeError(`unknown feature: ${e}`);
			this.#e.set(e, t);
		}
		#t(e) {
			let t = function(e) {
				if (o.includes(e)) return function(e) {
					try {
						return r[e](), !0;
					} catch (e) {
						if (e.code !== `ERR_UNKNOWN_BUILTIN_MODULE` && e.code !== `ERR_NO_CRYPTO`) throw e;
						return !1;
					}
				}(`node:${e}`);
				if (i.includes(e)) {
					let [t, n] = a[e];
					return function(e, t) {
						return r[e]()[t] !== void 0;
					}(t, n);
				}
				throw TypeError(`unknown feature: ${e}`);
			}(e);
			return this.#e.set(e, t), t;
		}
	}();
	t.exports.runtimeFeatures = c, t.exports.default = c;
})), D = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { types: i, inspect: a } = (/* @__PURE__ */ n())(`node:util`), { runtimeFeatures: o } = E(), s = Function.call.bind(Function.prototype[Symbol.hasInstance]), c = {
		converters: {},
		util: {},
		errors: {},
		is: {}
	};
	c.errors.exception = function(e) {
		return /* @__PURE__ */ TypeError(`${e.header}: ${e.message}`);
	}, c.errors.conversionFailed = function(e) {
		let t = e.types.length === 1 ? `` : ` one of`, n = `${e.argument} could not be converted to${t}: ${e.types.join(`, `)}.`;
		return c.errors.exception({
			header: e.prefix,
			message: n
		});
	}, c.errors.invalidArgument = function(e) {
		return c.errors.exception({
			header: e.prefix,
			message: `"${e.value}" is an invalid ${e.type}.`
		});
	}, c.brandCheck = function(e, t) {
		if (!s(t, e)) {
			let e = /* @__PURE__ */ TypeError(`Illegal invocation`);
			throw e.code = `ERR_INVALID_THIS`, e;
		}
	}, c.brandCheckMultiple = function(e) {
		let t = e.map((e) => c.util.MakeTypeAssertion(e));
		return (e) => {
			if (t.every((t) => !t(e))) {
				let e = /* @__PURE__ */ TypeError(`Illegal invocation`);
				throw e.code = `ERR_INVALID_THIS`, e;
			}
		};
	}, c.argumentLengthCheck = function({ length: e }, t, n) {
		if (e < t) throw c.errors.exception({
			message: `${t} argument${t === 1 ? `` : `s`} required, but${e ? ` only` : ``} ${e} found.`,
			header: n
		});
	}, c.illegalConstructor = function() {
		throw c.errors.exception({
			header: `TypeError`,
			message: `Illegal constructor`
		});
	}, c.util.MakeTypeAssertion = function(e) {
		return (t) => s(e, t);
	}, c.util.Type = function(e) {
		switch (typeof e) {
			case `undefined`: return 1;
			case `boolean`: return 2;
			case `string`: return 3;
			case `symbol`: return 4;
			case `number`: return 5;
			case `bigint`: return 6;
			case `function`:
			case `object`: return e === null ? 7 : 8;
		}
	}, c.util.Types = {
		UNDEFINED: 1,
		BOOLEAN: 2,
		STRING: 3,
		SYMBOL: 4,
		NUMBER: 5,
		BIGINT: 6,
		NULL: 7,
		OBJECT: 8
	}, c.util.TypeValueToString = function(e) {
		switch (c.util.Type(e)) {
			case 1: return `Undefined`;
			case 2: return `Boolean`;
			case 3: return `String`;
			case 4: return `Symbol`;
			case 5: return `Number`;
			case 6: return `BigInt`;
			case 7: return `Null`;
			case 8: return `Object`;
		}
	}, c.util.markAsUncloneable = o.has(`markAsUncloneable`) ? (/* @__PURE__ */ n())(`node:worker_threads`).markAsUncloneable : () => {}, c.util.ConvertToInt = function(e, t, n, r) {
		let i, a;
		t === 64 ? (i = 2 ** 53 - 1, a = n === `unsigned` ? 0 : -0x1fffffffffffff) : n === `unsigned` ? (a = 0, i = 2 ** t - 1) : (a = -(2 ** (t - 1)), i = 2 ** (t - 1) - 1);
		let o = Number(e);
		if (o === 0 && (o = 0), c.util.HasFlag(r, c.attributes.EnforceRange)) {
			if (Number.isNaN(o) || o === 1 / 0 || o === -1 / 0) throw c.errors.exception({
				header: `Integer conversion`,
				message: `Could not convert ${c.util.Stringify(e)} to an integer.`
			});
			if ((o = c.util.IntegerPart(o)) < a || o > i) throw c.errors.exception({
				header: `Integer conversion`,
				message: `Value must be between ${a}-${i}, got ${o}.`
			});
			return o;
		}
		return !Number.isNaN(o) && c.util.HasFlag(r, c.attributes.Clamp) ? (o = Math.min(Math.max(o, a), i), o = Math.floor(o) % 2 == 0 ? Math.floor(o) : Math.ceil(o)) : Number.isNaN(o) || o === 0 && Object.is(0, o) || o === 1 / 0 || o === -1 / 0 ? 0 : (o = c.util.IntegerPart(o), o %= 2 ** t, n === `signed` && o >= 2 ** (t - 1) ? o - 2 ** t : o);
	}, c.util.IntegerPart = function(e) {
		let t = Math.floor(Math.abs(e));
		return e < 0 ? -1 * t : t;
	}, c.util.Stringify = function(e) {
		switch (c.util.Type(e)) {
			case 4: return `Symbol(${e.description})`;
			case 8: return a(e);
			case 3: return `"${e}"`;
			case 6: return `${e}n`;
			default: return `${e}`;
		}
	}, c.util.IsResizableArrayBuffer = function(e) {
		if (i.isArrayBuffer(e)) return e.resizable;
		if (i.isSharedArrayBuffer(e)) return e.growable;
		throw c.errors.exception({
			header: `IsResizableArrayBuffer`,
			message: `"${c.util.Stringify(e)}" is not an array buffer.`
		});
	}, c.util.HasFlag = function(e, t) {
		return typeof e == `number` && (e & t) === t;
	}, c.sequenceConverter = function(e) {
		return (t, n, r, i) => {
			if (c.util.Type(t) !== 8) throw c.errors.exception({
				header: n,
				message: `${r} (${c.util.Stringify(t)}) is not iterable.`
			});
			let a = typeof i == `function` ? i() : t?.[Symbol.iterator]?.(), o = [], s = 0;
			if (a === void 0 || typeof a.next != `function`) throw c.errors.exception({
				header: n,
				message: `${r} is not iterable.`
			});
			for (;;) {
				let { done: t, value: i } = a.next();
				if (t) break;
				o.push(e(i, n, `${r}[${s++}]`));
			}
			return o;
		};
	}, c.recordConverter = function(e, t) {
		return (n, r, a) => {
			if (c.util.Type(n) !== 8) throw c.errors.exception({
				header: r,
				message: `${a} ("${c.util.TypeValueToString(n)}") is not an Object.`
			});
			let o = {};
			if (!i.isProxy(n)) {
				let i = [...Object.getOwnPropertyNames(n), ...Object.getOwnPropertySymbols(n)];
				for (let s of i) {
					let i = c.util.Stringify(s), l = e(s, r, `Key ${i} in ${a}`);
					o[l] = t(n[s], r, `${a}[${i}]`);
				}
				return o;
			}
			let s = Reflect.ownKeys(n);
			for (let i of s) if (Reflect.getOwnPropertyDescriptor(n, i)?.enumerable) {
				let s = e(i, r, a);
				o[s] = t(n[i], r, a);
			}
			return o;
		};
	}, c.interfaceConverter = function(e, t) {
		return (n, r, i) => {
			if (!e(n)) throw c.errors.exception({
				header: r,
				message: `Expected ${i} ("${c.util.Stringify(n)}") to be an instance of ${t}.`
			});
			return n;
		};
	}, c.dictionaryConverter = function(e) {
		return e.sort((e, t) => (e.key > t.key) - (e.key < t.key)), (t, n, r) => {
			let i = {};
			if (t != null && c.util.Type(t) !== 8) throw c.errors.exception({
				header: n,
				message: `Expected ${t} to be one of: Null, Undefined, Object.`
			});
			for (let a of e) {
				let { key: e, defaultValue: o, required: s, converter: l } = a;
				if (s === !0 && (t == null || !Object.hasOwn(t, e))) throw c.errors.exception({
					header: n,
					message: `Missing required key "${e}".`
				});
				let u = t?.[e], d = o !== void 0;
				if (d && u === void 0 && (u = o()), s || d || u !== void 0) {
					if (u = l(u, n, `${r}.${e}`), a.allowedValues && !a.allowedValues.includes(u)) throw c.errors.exception({
						header: n,
						message: `${u} is not an accepted type. Expected one of ${a.allowedValues.join(`, `)}.`
					});
					i[e] = u;
				}
			}
			return i;
		};
	}, c.nullableConverter = function(e) {
		return (t, n, r) => t === null ? t : e(t, n, r);
	}, c.is.USVString = function(e) {
		return typeof e == `string` && e.isWellFormed();
	}, c.is.ReadableStream = c.util.MakeTypeAssertion(ReadableStream), c.is.Blob = c.util.MakeTypeAssertion(Blob), c.is.URLSearchParams = c.util.MakeTypeAssertion(URLSearchParams), c.is.File = c.util.MakeTypeAssertion(File), c.is.URL = c.util.MakeTypeAssertion(URL), c.is.AbortSignal = c.util.MakeTypeAssertion(AbortSignal), c.is.MessagePort = c.util.MakeTypeAssertion(MessagePort), c.is.BufferSource = function(e) {
		return i.isArrayBuffer(e) || ArrayBuffer.isView(e) && i.isArrayBuffer(e.buffer);
	}, c.util.getCopyOfBytesHeldByBufferSource = function(e) {
		let t = e, n = 0, a = 0;
		if (i.isTypedArray(e) || i.isDataView(e) ? (t = e.buffer, n = e.byteOffset) : r(i.isAnyArrayBuffer(e)), a = e.byteLength, t.detached) return /* @__PURE__ */ new Uint8Array();
		let o = new Uint8Array(a), s = new Uint8Array(t, n, a);
		return o.set(s), o;
	}, c.converters.DOMString = function(e, t, n, r) {
		if (e === null && c.util.HasFlag(r, c.attributes.LegacyNullToEmptyString)) return ``;
		if (typeof e == `symbol`) throw c.errors.exception({
			header: t,
			message: `${n} is a symbol, which cannot be converted to a DOMString.`
		});
		return String(e);
	}, c.converters.ByteString = function(e, t, n) {
		if (typeof e == `symbol`) throw c.errors.exception({
			header: t,
			message: `${n} is a symbol, which cannot be converted to a ByteString.`
		});
		let r = String(e);
		for (let e = 0; e < r.length; e++) if (r.charCodeAt(e) > 255) throw TypeError(`Cannot convert argument to a ByteString because the character at index ${e} has a value of ${r.charCodeAt(e)} which is greater than 255.`);
		return r;
	}, c.converters.USVString = function(e) {
		return typeof e == `string` ? e.toWellFormed() : `${e}`.toWellFormed();
	}, c.converters.boolean = function(e) {
		return !!e;
	}, c.converters.any = function(e) {
		return e;
	}, c.converters[`long long`] = function(e, t, n) {
		return c.util.ConvertToInt(e, 64, `signed`, 0, t, n);
	}, c.converters[`unsigned long long`] = function(e, t, n) {
		return c.util.ConvertToInt(e, 64, `unsigned`, 0, t, n);
	}, c.converters[`unsigned long`] = function(e, t, n) {
		return c.util.ConvertToInt(e, 32, `unsigned`, 0, t, n);
	}, c.converters[`unsigned short`] = function(e, t, n, r) {
		return c.util.ConvertToInt(e, 16, `unsigned`, r, t, n);
	}, c.converters.ArrayBuffer = function(e, t, n, r) {
		if (c.util.Type(e) !== 8 || !i.isArrayBuffer(e)) throw c.errors.conversionFailed({
			prefix: t,
			argument: `${n} ("${c.util.Stringify(e)}")`,
			types: [`ArrayBuffer`]
		});
		if (!c.util.HasFlag(r, c.attributes.AllowResizable) && c.util.IsResizableArrayBuffer(e)) throw c.errors.exception({
			header: t,
			message: `${n} cannot be a resizable ArrayBuffer.`
		});
		return e;
	}, c.converters.SharedArrayBuffer = function(e, t, n, r) {
		if (c.util.Type(e) !== 8 || !i.isSharedArrayBuffer(e)) throw c.errors.conversionFailed({
			prefix: t,
			argument: `${n} ("${c.util.Stringify(e)}")`,
			types: [`SharedArrayBuffer`]
		});
		if (!c.util.HasFlag(r, c.attributes.AllowResizable) && c.util.IsResizableArrayBuffer(e)) throw c.errors.exception({
			header: t,
			message: `${n} cannot be a resizable SharedArrayBuffer.`
		});
		return e;
	}, c.converters.TypedArray = function(e, t, n, r, a) {
		if (c.util.Type(e) !== 8 || !i.isTypedArray(e) || e.constructor.name !== t.name) throw c.errors.conversionFailed({
			prefix: n,
			argument: `${r} ("${c.util.Stringify(e)}")`,
			types: [t.name]
		});
		if (!c.util.HasFlag(a, c.attributes.AllowShared) && i.isSharedArrayBuffer(e.buffer)) throw c.errors.exception({
			header: n,
			message: `${r} cannot be a view on a shared array buffer.`
		});
		if (!c.util.HasFlag(a, c.attributes.AllowResizable) && c.util.IsResizableArrayBuffer(e.buffer)) throw c.errors.exception({
			header: n,
			message: `${r} cannot be a view on a resizable array buffer.`
		});
		return e;
	}, c.converters.DataView = function(e, t, n, r) {
		if (c.util.Type(e) !== 8 || !i.isDataView(e)) throw c.errors.conversionFailed({
			prefix: t,
			argument: `${n} ("${c.util.Stringify(e)}")`,
			types: [`DataView`]
		});
		if (!c.util.HasFlag(r, c.attributes.AllowShared) && i.isSharedArrayBuffer(e.buffer)) throw c.errors.exception({
			header: t,
			message: `${n} cannot be a view on a shared array buffer.`
		});
		if (!c.util.HasFlag(r, c.attributes.AllowResizable) && c.util.IsResizableArrayBuffer(e.buffer)) throw c.errors.exception({
			header: t,
			message: `${n} cannot be a view on a resizable array buffer.`
		});
		return e;
	}, c.converters.ArrayBufferView = function(e, t, n, r) {
		if (c.util.Type(e) !== 8 || !i.isArrayBufferView(e)) throw c.errors.conversionFailed({
			prefix: t,
			argument: `${n} ("${c.util.Stringify(e)}")`,
			types: [`ArrayBufferView`]
		});
		if (!c.util.HasFlag(r, c.attributes.AllowShared) && i.isSharedArrayBuffer(e.buffer)) throw c.errors.exception({
			header: t,
			message: `${n} cannot be a view on a shared array buffer.`
		});
		if (!c.util.HasFlag(r, c.attributes.AllowResizable) && c.util.IsResizableArrayBuffer(e.buffer)) throw c.errors.exception({
			header: t,
			message: `${n} cannot be a view on a resizable array buffer.`
		});
		return e;
	}, c.converters.BufferSource = function(e, t, n, r) {
		if (i.isArrayBuffer(e)) return c.converters.ArrayBuffer(e, t, n, r);
		if (i.isArrayBufferView(e)) return r &= ~c.attributes.AllowShared, c.converters.ArrayBufferView(e, t, n, r);
		throw i.isSharedArrayBuffer(e) ? c.errors.exception({
			header: t,
			message: `${n} cannot be a SharedArrayBuffer.`
		}) : c.errors.conversionFailed({
			prefix: t,
			argument: `${n} ("${c.util.Stringify(e)}")`,
			types: [`ArrayBuffer`, `ArrayBufferView`]
		});
	}, c.converters.AllowSharedBufferSource = function(e, t, n, r) {
		if (i.isArrayBuffer(e)) return c.converters.ArrayBuffer(e, t, n, r);
		if (i.isSharedArrayBuffer(e)) return c.converters.SharedArrayBuffer(e, t, n, r);
		if (i.isArrayBufferView(e)) return r |= c.attributes.AllowShared, c.converters.ArrayBufferView(e, t, n, r);
		throw c.errors.conversionFailed({
			prefix: t,
			argument: `${n} ("${c.util.Stringify(e)}")`,
			types: [
				`ArrayBuffer`,
				`SharedArrayBuffer`,
				`ArrayBufferView`
			]
		});
	}, c.converters[`sequence<ByteString>`] = c.sequenceConverter(c.converters.ByteString), c.converters[`sequence<sequence<ByteString>>`] = c.sequenceConverter(c.converters[`sequence<ByteString>`]), c.converters[`record<ByteString, ByteString>`] = c.recordConverter(c.converters.ByteString, c.converters.ByteString), c.converters.Blob = c.interfaceConverter(c.is.Blob, `Blob`), c.converters.AbortSignal = c.interfaceConverter(c.is.AbortSignal, `AbortSignal`), c.converters.EventHandlerNonNull = function(e) {
		return c.util.Type(e) === 8 ? typeof e == `function` ? e : () => {} : null;
	}, c.attributes = {
		Clamp: 1,
		EnforceRange: 2,
		AllowShared: 4,
		AllowResizable: 8,
		LegacyNullToEmptyString: 16
	}, t.exports = { webidl: c };
})), O = /* @__PURE__ */ c$2(((e, t) => {
	let { Transform: r } = (/* @__PURE__ */ n())(`node:stream`), i = (/* @__PURE__ */ n())(`node:zlib`), { redirectStatusSet: a, referrerPolicyTokens: o, badPortsSet: s } = x(), { getGlobalOrigin: l } = S(), { collectAnHTTPQuotedString: u, parseMIMEType: d } = T(), { performance: f } = (/* @__PURE__ */ n())(`node:perf_hooks`), { ReadableStreamFrom: p, isValidHTTPToken: m, normalizedMethodRecordsBase: h } = c(), g = (/* @__PURE__ */ n())(`node:assert`), { isUint8Array: _ } = (/* @__PURE__ */ n())(`node:util/types`), { webidl: v } = D(), { isomorphicEncode: y, collectASequenceOfCodePoints: b, removeChars: C } = w();
	function E(e) {
		let t = e.urlList, n = t.length;
		return n === 0 ? null : t[n - 1].toString();
	}
	function O(e) {
		for (let t = 0; t < e.length; ++t) {
			let n = e.charCodeAt(t);
			if (n > 126 || n < 32) return !1;
		}
		return !0;
	}
	function k(e) {
		return e.urlList[e.urlList.length - 1];
	}
	let A = m;
	function j(e) {
		return (e[0] === `	` || e[0] === ` ` || e[e.length - 1] === `	` || e[e.length - 1] === ` ` || e.includes(`
`) || e.includes(`\r`) || e.includes(`\0`)) === !1;
	}
	function M(e, t) {
		return e;
	}
	function N() {
		return { referrerPolicy: `strict-origin-when-cross-origin` };
	}
	function P(e, t = !1) {
		return g(v.is.URL(e)), e = new URL(e), ee(e) ? `no-referrer` : (e.username = ``, e.password = ``, e.hash = ``, t === !0 && (e.pathname = ``, e.search = ``), e);
	}
	let F = RegExp.prototype.test.bind(/^127\.(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)\.){2}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]\d|\d)$/), I = RegExp.prototype.test.bind(/^(?:(?:0{1,4}:){7}|(?:0{1,4}:){1,6}:|::)0{0,3}1$/);
	function L(e) {
		return e.includes(`:`) ? (e[0] === `[` && e[e.length - 1] === `]` && (e = e.slice(1, -1)), I(e)) : F(e);
	}
	function R(e) {
		return v.is.URL(e) ? e.href === `about:blank` || e.href === `about:srcdoc` || e.protocol === `data:` || e.protocol === `blob:` || function(e) {
			return e == null || e === `null` ? !1 : !!((e = new URL(e)).protocol === `https:` || e.protocol === `wss:` || L(e.hostname) || e.hostname === `localhost` || e.hostname === `localhost.` || e.hostname.endsWith(`.localhost`) || e.hostname.endsWith(`.localhost.`) || e.protocol === `file:`);
		}(e.origin) : !1;
	}
	function z(e, t) {
		return e.origin === t.origin && e.origin === `null` || e.protocol === t.protocol && e.hostname === t.hostname && e.port === t.port;
	}
	let B = Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
	function V(e, t, n = 0, r = 1) {
		class i {
			#e;
			#t;
			#n;
			constructor(e, t) {
				this.#e = e, this.#t = t, this.#n = 0;
			}
			next() {
				if (typeof this != `object` || this === null || !(#e in this)) throw TypeError(`'next' called on an object that does not implement interface ${e} Iterator.`);
				let i = this.#n, a = t(this.#e);
				if (i >= a.length) return {
					value: void 0,
					done: !0
				};
				let { [n]: o, [r]: s } = a[i], c;
				switch (this.#n = i + 1, this.#t) {
					case `key`:
						c = o;
						break;
					case `value`:
						c = s;
						break;
					case `key+value`: c = [o, s];
				}
				return {
					value: c,
					done: !1
				};
			}
		}
		return delete i.prototype.constructor, Object.setPrototypeOf(i.prototype, B), Object.defineProperties(i.prototype, {
			[Symbol.toStringTag]: {
				writable: !1,
				enumerable: !1,
				configurable: !0,
				value: `${e} Iterator`
			},
			next: {
				writable: !0,
				enumerable: !0,
				configurable: !0
			}
		}), function(e, t) {
			return new i(e, t);
		};
	}
	async function H(e, t, n) {
		try {
			let r = [], i = 0;
			do {
				let { done: a, value: o } = await e.read();
				if (a) {
					t(Buffer.concat(r, i));
					return;
				}
				if (!_(o)) {
					n(/* @__PURE__ */ TypeError(`Received non-Uint8Array chunk`));
					return;
				}
				r.push(o), i += o.length;
			} while (1);
		} catch (e) {
			n(e);
		}
	}
	function ee(e) {
		g(`protocol` in e);
		let t = e.protocol;
		return t === `about:` || t === `blob:` || t === `data:`;
	}
	function U(e) {
		return typeof e == `string` && e[5] === `:` && e[0] === `h` && e[1] === `t` && e[2] === `t` && e[3] === `p` && e[4] === `s` || e.protocol === `https:`;
	}
	function W(e) {
		g(`protocol` in e);
		let t = e.protocol;
		return t === `http:` || t === `https:`;
	}
	var G = class extends r {
		#e;
		constructor(e) {
			super(), this.#e = e;
		}
		_transform(e, t, n) {
			if (!this._inflateStream) {
				if (e.length === 0) {
					n();
					return;
				}
				this._inflateStream = (e[0] & 15) == 8 ? i.createInflate(this.#e) : i.createInflateRaw(this.#e), this._inflateStream.on(`data`, this.push.bind(this)), this._inflateStream.on(`end`, () => this.push(null)), this._inflateStream.on(`error`, (e) => this.destroy(e));
			}
			this._inflateStream.write(e, t, n);
		}
		_final(e) {
			this._inflateStream &&= (this._inflateStream.end(), null), e();
		}
	};
	function K(e, t) {
		let n = t.get(e, !0);
		return n === null ? null : function(e) {
			let t = { position: 0 }, n = [], r = ``;
			for (; t.position < e.length;) {
				if (r += b((e) => e !== `"` && e !== `,`, e, t), t.position < e.length) {
					if (e.charCodeAt(t.position) === 34) {
						if (r += u(e, t), t.position < e.length) continue;
					} else g(e.charCodeAt(t.position) === 44), t.position++;
				}
				r = C(r, !0, !0, (e) => e === 9 || e === 32), n.push(r), r = ``;
			}
			return n;
		}(n);
	}
	var te = class {
		get baseUrl() {
			return l();
		}
		get origin() {
			return this.baseUrl?.origin;
		}
		policyContainer = N();
	};
	t.exports = {
		isAborted: function(e) {
			return e.controller.state === `aborted`;
		},
		isCancelled: function(e) {
			return e.controller.state === `aborted` || e.controller.state === `terminated`;
		},
		isValidEncodedURL: O,
		ReadableStreamFrom: p,
		tryUpgradeRequestToAPotentiallyTrustworthyURL: function(e) {},
		clampAndCoarsenConnectionTimingInfo: function(e, t, n) {
			return !e?.startTime || e.startTime < t ? {
				domainLookupStartTime: t,
				domainLookupEndTime: t,
				connectionStartTime: t,
				connectionEndTime: t,
				secureConnectionStartTime: t,
				ALPNNegotiatedProtocol: e?.ALPNNegotiatedProtocol
			} : {
				domainLookupStartTime: M(e.domainLookupStartTime, n),
				domainLookupEndTime: M(e.domainLookupEndTime, n),
				connectionStartTime: M(e.connectionStartTime, n),
				connectionEndTime: M(e.connectionEndTime, n),
				secureConnectionStartTime: M(e.secureConnectionStartTime, n),
				ALPNNegotiatedProtocol: e.ALPNNegotiatedProtocol
			};
		},
		coarsenedSharedCurrentTime: function(e) {
			return M(f.now(), e);
		},
		determineRequestsReferrer: function(e) {
			let t = e.referrerPolicy;
			g(t);
			let n = null;
			if (e.referrer === `client`) {
				let e = l();
				if (!e || e.origin === `null`) return `no-referrer`;
				n = new URL(e);
			} else v.is.URL(e.referrer) && (n = e.referrer);
			let r = P(n), i = P(n, !0);
			switch (r.toString().length > 4096 && (r = i), t) {
				case `no-referrer`: return `no-referrer`;
				case `origin`: return i ?? P(n, !0);
				case `unsafe-url`: return r;
				case `strict-origin`: {
					let t = k(e);
					return R(r) && !R(t) ? `no-referrer` : i;
				}
				case `strict-origin-when-cross-origin`: {
					let t = k(e);
					return z(r, t) ? r : R(r) && !R(t) ? `no-referrer` : i;
				}
				case `same-origin`: return z(e, r) ? r : `no-referrer`;
				case `origin-when-cross-origin`: return z(e, r) ? r : i;
				case `no-referrer-when-downgrade`: {
					let t = k(e);
					return R(r) && !R(t) ? `no-referrer` : r;
				}
			}
		},
		makePolicyContainer: N,
		clonePolicyContainer: function(e) {
			return { referrerPolicy: e.referrerPolicy };
		},
		appendFetchMetadata: function(e) {
			let t = null;
			t = e.mode, e.headersList.set(`sec-fetch-mode`, t, !0);
		},
		appendRequestOriginHeader: function(e) {
			let t = e.origin;
			if (t !== `client` && t !== void 0) {
				if (e.responseTainting === `cors` || e.mode === `websocket`) e.headersList.append(`origin`, t, !0);
				else if (e.method !== `GET` && e.method !== `HEAD`) {
					switch (e.referrerPolicy) {
						case `no-referrer`:
							t = null;
							break;
						case `no-referrer-when-downgrade`:
						case `strict-origin`:
						case `strict-origin-when-cross-origin`:
							e.origin && U(e.origin) && !U(k(e)) && (t = null);
							break;
						case `same-origin`: z(e, k(e)) || (t = null);
					}
					e.headersList.append(`origin`, t, !0);
				}
			}
		},
		TAOCheck: function() {
			return `success`;
		},
		corsCheck: function() {
			return `success`;
		},
		crossOriginResourcePolicyCheck: function() {
			return `allowed`;
		},
		createOpaqueTimingInfo: function(e) {
			return {
				startTime: e.startTime ?? 0,
				redirectStartTime: 0,
				redirectEndTime: 0,
				postRedirectStartTime: e.startTime ?? 0,
				finalServiceWorkerStartTime: 0,
				finalNetworkResponseStartTime: 0,
				finalNetworkRequestStartTime: 0,
				endTime: 0,
				encodedBodySize: 0,
				decodedBodySize: 0,
				finalConnectionTimingInfo: null
			};
		},
		setRequestReferrerPolicyOnRedirect: function(e, t) {
			let n = function(e) {
				let t = (e.headersList.get(`referrer-policy`, !0) ?? ``).split(`,`), n = ``;
				if (t.length) for (let e = t.length; e !== 0; e--) {
					let r = t[e - 1].trim();
					if (o.has(r)) {
						n = r;
						break;
					}
				}
				return n;
			}(t);
			n !== `` && (e.referrerPolicy = n);
		},
		isValidHTTPToken: m,
		requestBadPort: function(e) {
			let t = k(e);
			return W(t) && s.has(t.port) ? `blocked` : `allowed`;
		},
		requestCurrentURL: k,
		responseURL: E,
		responseLocationURL: function(e, t) {
			if (!a.has(e.status)) return null;
			let n = e.headersList.get(`location`, !0);
			return n !== null && j(n) && (O(n) || (n = function(e) {
				return Buffer.from(e, `binary`).toString(`utf8`);
			}(n)), n = new URL(n, E(e))), n && !n.hash && (n.hash = t), n;
		},
		isURLPotentiallyTrustworthy: R,
		isValidReasonPhrase: function(e) {
			for (let t = 0; t < e.length; ++t) {
				let n = e.charCodeAt(t);
				if (!(n === 9 || n >= 32 && n <= 126 || n >= 128 && n <= 255)) return !1;
			}
			return !0;
		},
		sameOrigin: z,
		normalizeMethod: function(e) {
			return h[e.toLowerCase()] ?? e;
		},
		iteratorMixin: function(e, t, n, r = 0, i = 1) {
			let a = V(e, n, r, i), o = {
				keys: {
					writable: !0,
					enumerable: !0,
					configurable: !0,
					value: function() {
						return v.brandCheck(this, t), a(this, `key`);
					}
				},
				values: {
					writable: !0,
					enumerable: !0,
					configurable: !0,
					value: function() {
						return v.brandCheck(this, t), a(this, `value`);
					}
				},
				entries: {
					writable: !0,
					enumerable: !0,
					configurable: !0,
					value: function() {
						return v.brandCheck(this, t), a(this, `key+value`);
					}
				},
				forEach: {
					writable: !0,
					enumerable: !0,
					configurable: !0,
					value: function(n, r = globalThis) {
						if (v.brandCheck(this, t), v.argumentLengthCheck(arguments, 1, `${e}.forEach`), typeof n != `function`) throw TypeError(`Failed to execute 'forEach' on '${e}': parameter 1 is not of type 'Function'.`);
						for (let { 0: e, 1: t } of a(this, `key+value`)) n.call(r, t, e, this);
					}
				}
			};
			return Object.defineProperties(t.prototype, {
				...o,
				[Symbol.iterator]: {
					writable: !0,
					enumerable: !1,
					configurable: !0,
					value: o.entries.value
				}
			});
		},
		createIterator: V,
		isValidHeaderName: A,
		isValidHeaderValue: j,
		isErrorLike: function(e) {
			return e instanceof Error || e?.constructor?.name === `Error` || e?.constructor?.name === `DOMException`;
		},
		fullyReadBody: function(e, t, n) {
			try {
				H(e.stream.getReader(), t, n);
			} catch (e) {
				n(e);
			}
		},
		readableStreamClose: function(e) {
			try {
				e.close(), e.byobRequest?.respond(0);
			} catch (e) {
				if (!e.message.includes(`Controller is already closed`) && !e.message.includes(`ReadableStream is already closed`)) throw e;
			}
		},
		urlIsLocal: ee,
		urlHasHttpsScheme: U,
		urlIsHttpHttpsScheme: W,
		readAllBytes: H,
		simpleRangeHeaderValue: function(e, t) {
			if (!e.startsWith(`bytes`)) return `failure`;
			let n = { position: 5 };
			if (t && b((e) => e === `	` || e === ` `, e, n), e.charCodeAt(n.position) !== 61) return `failure`;
			n.position++, t && b((e) => e === `	` || e === ` `, e, n);
			let r = b((e) => {
				let t = e.charCodeAt(0);
				return t >= 48 && t <= 57;
			}, e, n), i = r.length ? Number(r) : null;
			if (t && b((e) => e === `	` || e === ` `, e, n), e.charCodeAt(n.position) !== 45) return `failure`;
			n.position++, t && b((e) => e === `	` || e === ` `, e, n);
			let a = b((e) => {
				let t = e.charCodeAt(0);
				return t >= 48 && t <= 57;
			}, e, n), o = a.length ? Number(a) : null;
			return n.position < e.length || o === null && i === null || i > o ? `failure` : {
				rangeStartValue: i,
				rangeEndValue: o
			};
		},
		buildContentRange: function(e, t, n) {
			let r = `bytes `;
			return r += y(`${e}`), r += `-`, r += y(`${t}`), r += `/`, r += y(`${n}`);
		},
		createInflate: function(e) {
			return new G(e);
		},
		extractMimeType: function(e) {
			let t = null, n = null, r = null, i = K(`content-type`, e);
			if (i === null) return `failure`;
			for (let e of i) {
				let i = d(e);
				i !== `failure` && i.essence !== `*/*` && ((r = i).essence === n ? !r.parameters.has(`charset`) && t !== null && r.parameters.set(`charset`, t) : (t = null, r.parameters.has(`charset`) && (t = r.parameters.get(`charset`)), n = r.essence));
			}
			return r ?? `failure`;
		},
		getDecodeSplit: K,
		environmentSettingsObject: new class {
			settingsObject = new te();
		}(),
		isOriginIPPotentiallyTrustworthy: L,
		hasAuthenticationEntry: function(e) {
			return !1;
		},
		includesCredentials: function(e) {
			return !!(e.username || e.password);
		},
		isTraversableNavigable: function(e) {
			return e != null && e !== `client` && e !== `no-traversable`;
		}
	};
})), k = /* @__PURE__ */ c$2(((e, t) => {
	let { iteratorMixin: r } = O(), { kEnumerableProperty: i } = c(), { webidl: a } = D(), o = (/* @__PURE__ */ n())(`node:util`);
	var s = class e {
		#e = [];
		constructor(e = void 0) {
			if (a.util.markAsUncloneable(this), e !== void 0) throw a.errors.conversionFailed({
				prefix: `FormData constructor`,
				argument: `Argument 1`,
				types: [`undefined`]
			});
		}
		append(t, n, r = void 0) {
			a.brandCheck(this, e);
			let i = `FormData.append`;
			a.argumentLengthCheck(arguments, 2, i), t = a.converters.USVString(t), arguments.length === 3 || a.is.Blob(n) ? (n = a.converters.Blob(n, i, `value`), r !== void 0 && (r = a.converters.USVString(r))) : n = a.converters.USVString(n);
			let o = d(t, n, r);
			this.#e.push(o);
		}
		delete(t) {
			a.brandCheck(this, e), a.argumentLengthCheck(arguments, 1, `FormData.delete`), t = a.converters.USVString(t), this.#e = this.#e.filter((e) => e.name !== t);
		}
		get(t) {
			a.brandCheck(this, e), a.argumentLengthCheck(arguments, 1, `FormData.get`), t = a.converters.USVString(t);
			let n = this.#e.findIndex((e) => e.name === t);
			return n === -1 ? null : this.#e[n].value;
		}
		getAll(t) {
			return a.brandCheck(this, e), a.argumentLengthCheck(arguments, 1, `FormData.getAll`), t = a.converters.USVString(t), this.#e.filter((e) => e.name === t).map((e) => e.value);
		}
		has(t) {
			return a.brandCheck(this, e), a.argumentLengthCheck(arguments, 1, `FormData.has`), t = a.converters.USVString(t), this.#e.findIndex((e) => e.name === t) !== -1;
		}
		set(t, n, r = void 0) {
			a.brandCheck(this, e);
			let i = `FormData.set`;
			a.argumentLengthCheck(arguments, 2, i), t = a.converters.USVString(t), arguments.length === 3 || a.is.Blob(n) ? (n = a.converters.Blob(n, i, `value`), r !== void 0 && (r = a.converters.USVString(r))) : n = a.converters.USVString(n);
			let o = d(t, n, r), s = this.#e.findIndex((e) => e.name === t);
			s === -1 ? this.#e.push(o) : this.#e = [
				...this.#e.slice(0, s),
				o,
				...this.#e.slice(s + 1).filter((e) => e.name !== t)
			];
		}
		[o.inspect.custom](e, t) {
			let n = this.#e.reduce((e, t) => (e[t.name] ? Array.isArray(e[t.name]) ? e[t.name].push(t.value) : e[t.name] = [e[t.name], t.value] : e[t.name] = t.value, e), { __proto__: null });
			t.depth ??= e, t.colors ??= !0;
			let r = o.formatWithOptions(t, n);
			return `FormData ${r.slice(r.indexOf(`]`) + 2)}`;
		}
		static getFormDataState(e) {
			return e.#e;
		}
		static setFormDataState(e, t) {
			e.#e = t;
		}
	};
	let { getFormDataState: l, setFormDataState: u } = s;
	function d(e, t, n) {
		if (typeof t != `string` && (a.is.File(t) || (t = new File([t], `blob`, { type: t.type })), n !== void 0)) {
			let e = {
				type: t.type,
				lastModified: t.lastModified
			};
			t = new File([t], n, e);
		}
		return {
			name: e,
			value: t
		};
	}
	Reflect.deleteProperty(s, `getFormDataState`), Reflect.deleteProperty(s, `setFormDataState`), r(`FormData`, s, l, `name`, `value`), Object.defineProperties(s.prototype, {
		append: i,
		delete: i,
		get: i,
		getAll: i,
		has: i,
		set: i,
		[Symbol.toStringTag]: {
			value: `FormData`,
			configurable: !0
		}
	}), a.is.FormData = a.util.MakeTypeAssertion(s), t.exports = {
		FormData: s,
		makeEntry: d,
		setFormDataState: u
	};
})), A = /* @__PURE__ */ c$2(((e, t) => {
	let { bufferToLowerCasedHeaderName: r } = c(), { HTTP_TOKEN_CODEPOINTS: i } = T(), { makeEntry: a } = k(), { webidl: o } = D(), s = (/* @__PURE__ */ n())(`node:assert`), { isomorphicDecode: l } = w(), u = Buffer.from(`--`), d = new TextDecoder(), f = new TextDecoder(`utf-8`, { ignoreBOM: !0 });
	function p(e) {
		for (let t = 0; t < e.length; ++t) if (e.charCodeAt(t) & -128) return !1;
		return !0;
	}
	function m(e, t) {
		e[t.position] === 59 && t.position++, g((e) => e === 32 || e === 9, e, t);
		let n = g((e) => b(e) && e !== 61 && e !== 42, e, t);
		if (n.length === 0) return null;
		let r = n.toString(`ascii`).toLowerCase(), i = e[t.position] === 42, a;
		if (i && t.position++, e[t.position] !== 61) return null;
		if (t.position++, g((e) => e === 32 || e === 9, e, t), i) {
			let n = g((e) => e !== 32 && e !== 13 && e !== 10 && e !== 59, e, t);
			if (n[0] !== 117 && n[0] !== 85 || n[1] !== 116 && n[1] !== 84 || n[2] !== 102 && n[2] !== 70 || n[3] !== 45 || n[4] !== 56) throw y(`unknown encoding, expected utf-8''`);
			a = decodeURIComponent(d.decode(n.subarray(7)));
		} else if (e[t.position] === 34) {
			t.position++;
			let n = g((e) => e !== 10 && e !== 13 && e !== 34, e, t);
			if (e[t.position] !== 34) throw y(`Closing quote not found`);
			t.position++, a = d.decode(n).replace(/%0A/gi, `
`).replace(/%0D/gi, `\r`).replace(/%22/g, `"`);
		} else {
			let n = g((e) => b(e) && e !== 59, e, t);
			a = d.decode(n);
		}
		return {
			name: r,
			value: a,
			extended: i
		};
	}
	function h(e, t) {
		let n = null, a = null, o = null, s = null;
		for (;;) {
			if (e[t.position] === 13 && e[t.position + 1] === 10) {
				if (n === null) throw y(`header name is null`);
				return {
					name: n,
					filename: a,
					contentType: o,
					encoding: s
				};
			}
			let c = g((e) => e !== 10 && e !== 13 && e !== 58, e, t);
			if (c = _(c, !0, !0, (e) => e === 9 || e === 32), !i.test(c.toString())) throw y(`header name does not match the field-name token production`);
			if (e[t.position] !== 58) throw y(`expected :`);
			switch (t.position++, g((e) => e === 32 || e === 9, e, t), r(c)) {
				case `content-disposition`: {
					n = a = null;
					let r = !1;
					if (g((e) => b(e), e, t).toString(`ascii`).toLowerCase() !== `form-data`) throw y(`expected form-data for content-disposition header`);
					for (; t.position < e.length && (e[t.position] !== 13 || e[t.position + 1] !== 10);) {
						let i = m(e, t);
						if (!i) break;
						i.name === `name` ? n = i.value : i.name === `filename` && (i.extended ? (a = i.value, r = !0) : r || (a = i.value));
					}
					if (n === null) throw y(`name attribute is required in content-disposition header`);
					break;
				}
				case `content-type`: {
					let n = g((e) => e !== 10 && e !== 13, e, t);
					n = _(n, !1, !0, (e) => e === 9 || e === 32), o = l(n);
					break;
				}
				case `content-transfer-encoding`: {
					let n = g((e) => e !== 10 && e !== 13, e, t);
					n = _(n, !1, !0, (e) => e === 9 || e === 32), s = l(n);
					break;
				}
				default: g((e) => e !== 10 && e !== 13, e, t);
			}
			if (e[t.position] !== 13 || e[t.position + 1] !== 10) throw y(`expected CRLF`);
			t.position += 2;
		}
	}
	function g(e, t, n) {
		let r = n.position;
		for (; r < t.length && e(t[r]);) ++r;
		return t.subarray(n.position, n.position = r);
	}
	function _(e, t, n, r) {
		let i = 0, a = e.length - 1;
		if (t) for (; i < e.length && r(e[i]);) i++;
		if (n) for (; a > 0 && r(e[a]);) a--;
		return i === 0 && a === e.length - 1 ? e : e.subarray(i, a + 1);
	}
	function v(e, t, n) {
		if (e.length < t.length) return !1;
		for (let r = 0; r < t.length; r++) if (t[r] !== e[n.position + r]) return !1;
		return !0;
	}
	function y(e) {
		return TypeError(`Failed to parse body as FormData.`, { cause: TypeError(e) });
	}
	function b(e) {
		return e <= 127 && e !== 32 && e !== 9 && !(e <= 31 || e === 127) && e !== 40 && e !== 41 && e !== 60 && e !== 62 && e !== 64 && e !== 44 && e !== 59 && e !== 58 && e !== 92 && e !== 34 && e !== 47 && e !== 91 && e !== 93 && e !== 63 && e !== 61;
	}
	t.exports = {
		multipartFormDataParser: function(e, t) {
			s(t !== `failure` && t.essence === `multipart/form-data`);
			let n = t.parameters.get(`boundary`);
			if (n === void 0) throw y(`missing boundary in content-type header`);
			let r = Buffer.from(`--${n}`, `utf8`), i = [], c = { position: 0 }, l = e.indexOf(r);
			if (l === -1) throw y(`no boundary found in multipart body`);
			for (c.position = l;;) {
				if (e.subarray(c.position, c.position + r.length).equals(r)) c.position += r.length;
				else throw y(`expected a value starting with -- and the boundary`);
				if (v(e, u, c)) return i;
				if (e[c.position] !== 13 || e[c.position + 1] !== 10) throw y(`expected CRLF`);
				c.position += 2;
				let { name: t, filename: n, contentType: l, encoding: d } = h(e, c), m, g;
				c.position += 2;
				{
					let t = e.indexOf(r.subarray(2), c.position);
					if (t === -1) throw y(`expected boundary after body`);
					m = e.subarray(c.position, t - 4), c.position += m.length, d === `base64` && (m = Buffer.from(m.toString(), `base64`));
				}
				if (e[c.position] !== 13 || e[c.position + 1] !== 10) throw y(`expected CRLF`);
				c.position += 2, n === null ? g = f.decode(Buffer.from(m)) : (l ??= `text/plain`, p(l) || (l = ``), g = new File([m], n, { type: l })), s(o.is.USVString(t)), s(typeof g == `string` && o.is.USVString(g) || o.is.File(g)), i.push(a(t, g, n));
			}
		},
		validateBoundary: function(e) {
			let t = e.length;
			if (t < 27 || t > 70) return !1;
			for (let n = 0; n < t; ++n) {
				let t = e.charCodeAt(n);
				if (!(t >= 48 && t <= 57 || t >= 65 && t <= 90 || t >= 97 && t <= 122 || t === 39 || t === 45 || t === 95)) return !1;
			}
			return !0;
		}
	};
})), j = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = { createDeferredPromise: function() {
		let e, t;
		return {
			promise: new Promise((n, r) => {
				e = n, t = r;
			}),
			resolve: e,
			reject: t
		};
	} };
})), M = /* @__PURE__ */ c$2(((e, t) => {
	let r = c(), { ReadableStreamFrom: i, readableStreamClose: a, fullyReadBody: o, extractMimeType: s } = O(), { FormData: l, setFormDataState: u } = k(), { webidl: d } = D(), f = (/* @__PURE__ */ n())(`node:assert`), { isErrored: p, isDisturbed: m } = (/* @__PURE__ */ n())(`node:stream`), { isUint8Array: h } = (/* @__PURE__ */ n())(`node:util/types`), { serializeAMimeType: g } = T(), { multipartFormDataParser: _ } = A(), { createDeferredPromise: v } = j(), { parseJSONFromBytes: y } = w(), { utf8DecodeBytes: b } = C(), { runtimeFeatures: x } = E(), S = x.has(`crypto`) ? (/* @__PURE__ */ n())(`node:crypto`).randomInt : (e) => Math.floor(Math.random() * e), M = new TextEncoder();
	function N() {}
	function P(e, t = !1) {
		let n = null;
		n = d.is.ReadableStream(e) ? e : d.is.Blob(e) ? e.stream() : new ReadableStream({
			start() {},
			async pull(e) {
				let t = o(), r = t?.[Symbol.asyncIterator]?.();
				if (r == null) t?.length && !p(n) && e.enqueue(typeof t == `string` ? M.encode(t) : new Uint8Array(t)), queueMicrotask(() => a(e));
				else for (;;) {
					let { value: t, done: i } = await r.next();
					if (i) {
						queueMicrotask(() => a(e));
						return;
					}
					if (t.length && !p(n)) {
						e.enqueue(new Uint8Array(t));
						return;
					}
				}
			},
			cancel(e) {
				return o()[Symbol.asyncIterator]?.().return(e);
			},
			type: `bytes`
		}), f(d.is.ReadableStream(n));
		let o = null, s = null, c = null, l = null;
		if (typeof e == `string`) s = e, l = `text/plain;charset=UTF-8`;
		else if (d.is.URLSearchParams(e)) s = e.toString(), l = `application/x-www-form-urlencoded;charset=UTF-8`;
		else if (d.is.BufferSource(e)) s = d.util.getCopyOfBytesHeldByBufferSource(e);
		else if (d.is.FormData(e)) {
			let t = `----formdata-undici-0${`${S(1e11)}`.padStart(11, `0`)}`, n = `--${t}\r
Content-Disposition: form-data`, 
			/*! formdata-polyfill. MIT License. Jimmy Wärting <https://jimmy.warting.se/opensource> */
			r = (e) => e.replace(/\n/g, `%0A`).replace(/\r/g, `%0D`).replace(/"/g, `%22`), i = (e) => e.replace(/\r?\n|\r/g, `\r
`), a = [], u = new Uint8Array([13, 10]);
			c = 0;
			let d = !1;
			for (let [t, o] of e) if (typeof o == `string`) {
				let e = M.encode(n + `; name="${r(i(t))}"\r
\r
${i(o)}\r
`);
				a.push(e), c += e.byteLength;
			} else {
				let e = M.encode(`${n}; name="${r(i(t))}"` + (o.name ? `; filename="${r(o.name)}"` : ``) + `\r
Content-Type: ${o.type || `application/octet-stream`}\r
\r
`);
				a.push(e, o, u), typeof o.size == `number` ? c += e.byteLength + o.size + u.byteLength : d = !0;
			}
			let f = M.encode(`--${t}--\r
`);
			a.push(f), c += f.byteLength, d && (c = null), s = e;
			let p = (async function* () {
				for (let e of a) e.stream ? yield* e.stream() : yield e;
			})();
			o = () => p, l = `multipart/form-data; boundary=${t}`;
		} else if (d.is.Blob(e)) s = e, c = e.size, e.type && (l = e.type);
		else if (typeof e[Symbol.asyncIterator] == `function`) {
			if (t) throw TypeError(`keepalive`);
			if (r.isDisturbed(e) || e.locked) throw TypeError(`Response body object should not be disturbed or locked`);
			n = d.is.ReadableStream(e) ? e : i(e);
		}
		return (typeof s == `string` || h(s)) && (o = () => s, c = typeof s == `string` ? Buffer.byteLength(s) : s.length), [{
			stream: n,
			source: s,
			length: c
		}, l];
	}
	function F(e, t, n, r) {
		try {
			d.brandCheck(e, n);
		} catch (e) {
			return Promise.reject(e);
		}
		if (e = r(e), I(e)) return Promise.reject(/* @__PURE__ */ TypeError(`Body is unusable: Body has already been read`));
		let i = v(), a = i.reject, s = (e) => {
			try {
				i.resolve(t(e));
			} catch (e) {
				a(e);
			}
		};
		return e.body == null ? s(Buffer.allocUnsafe(0)) : o(e.body, s, a), i.promise;
	}
	function I(e) {
		let t = e.body;
		return t != null && (t.stream.locked || r.isDisturbed(t.stream));
	}
	function L(e) {
		let t = e.headersList, n = s(t);
		return n === `failure` ? null : n;
	}
	t.exports = {
		extractBody: P,
		safelyExtractBody: function(e, t = !1) {
			return d.is.ReadableStream(e) && (f(!r.isDisturbed(e), `The body has already been consumed.`), f(!e.locked, `The stream is locked.`)), P(e, t);
		},
		cloneBody: function(e) {
			let { 0: t, 1: n } = e.stream.tee();
			return e.stream = t, {
				stream: n,
				length: e.length,
				source: e.source
			};
		},
		mixinBody: function(e, t) {
			Object.assign(e.prototype, function(e, t) {
				return {
					blob() {
						return F(this, (e) => {
							let n = L(t(this));
							return n === null ? n = `` : n &&= g(n), new Blob([e], { type: n });
						}, e, t);
					},
					arrayBuffer() {
						return F(this, (e) => new Uint8Array(e).buffer, e, t);
					},
					text() {
						return F(this, b, e, t);
					},
					json() {
						return F(this, y, e, t);
					},
					formData() {
						return F(this, (e) => {
							let n = L(t(this));
							if (n !== null) switch (n.essence) {
								case `multipart/form-data`: {
									let t = _(e, n), r = new l();
									return u(r, t), r;
								}
								case `application/x-www-form-urlencoded`: {
									let t = new URLSearchParams(e.toString()), n = new l();
									for (let [e, r] of t) n.append(e, r);
									return n;
								}
							}
							throw TypeError(`Content-Type was not one of "multipart/form-data" or "application/x-www-form-urlencoded".`);
						}, e, t);
					},
					bytes() {
						return F(this, (e) => new Uint8Array(e), e, t);
					}
				};
			}(e, t));
		},
		streamRegistry: new FinalizationRegistry((e) => {
			let t = e.deref();
			t && !t.locked && !m(t) && !p(t) && t.cancel(`Response object has been garbage collected`).catch(N);
		}),
		bodyUnusable: I
	};
})), N = /* @__PURE__ */ c$2(((e, t) => {
	let o = (/* @__PURE__ */ n())(`node:assert`), s = c(), { channels: l } = u(), d = i(), { RequestContentLengthMismatchError: f, ResponseContentLengthMismatchError: p, RequestAbortedError: m, InvalidArgumentError: h, HeadersTimeoutError: g, HeadersOverflowError: _, SocketError: x, InformationalError: S, BodyTimeoutError: C, HTTPParserError: w, ResponseExceededMaxSizeError: T } = a(), { kUrl: E, kReset: D, kClient: O, kParser: k, kBlocking: A, kRunning: j, kPending: N, kSize: P, kWriting: F, kQueue: I, kNoRef: L, kKeepAliveDefaultTimeout: R, kHostHeader: z, kPendingIdx: B, kRunningIdx: V, kError: H, kPipelining: ee, kSocket: U, kKeepAliveTimeoutValue: W, kMaxHeadersSize: G, kKeepAliveMaxTimeout: K, kKeepAliveTimeoutThreshold: te, kHeadersTimeout: q, kBodyTimeout: J, kStrictContentLength: Y, kMaxRequests: ne, kCounter: re, kMaxResponseSize: ie, kOnError: ae, kResume: X, kHTTPContext: oe, kClosed: se } = r(), Z = v(), Q = Buffer.alloc(0), ce = Buffer[Symbol.species], le = s.removeAllListeners, ue = Symbol(`kIdleSocketValidation`), de = Symbol(`kIdleSocketValidationTimeout`), et = Symbol(`kSocketUsed`), tt = Symbol(`kTypeOfService`), nt, rt = null, $ = null, it = null, at = 0, ot = null;
	var st = class {
		constructor(e, t, { exports: n }) {
			this.llhttp = n, this.ptr = this.llhttp.llhttp_alloc(Z.TYPE.RESPONSE), this.client = e, this.socket = t, this.timeout = null, this.timeoutWeakRef = new WeakRef(this), this.timeoutValue = null, this.timeoutType = null, this.statusCode = 0, this.statusText = ``, this.upgrade = !1, this.headers = [], this.headersSize = 0, this.headersMaxSize = e[G], this.shouldKeepAlive = !1, this.paused = !1, this.resume = this.resume.bind(this), this.bytesRead = 0, this.keepAlive = ``, this.contentLength = ``, this.connection = ``, this.maxResponseSize = e[ie];
		}
		setTimeout(e, t) {
			e !== this.timeoutValue || t & 1 ^ this.timeoutType & 1 ? (this.timeout &&= (d.clearTimeout(this.timeout), null), e && (t & 1 ? this.timeout = d.setFastTimeout(ct, e, this.timeoutWeakRef) : (this.timeout = setTimeout(ct, e, this.timeoutWeakRef), this.timeout?.unref())), this.timeoutValue = e) : this.timeout && this.timeout.refresh && this.timeout.refresh(), this.timeoutType = t;
		}
		resume() {
			!this.socket.destroyed && this.paused && (o(this.ptr != null), o($ === null), this.llhttp.llhttp_resume(this.ptr), o(this.timeoutType === 5), this.timeout && this.timeout.refresh && this.timeout.refresh(), this.paused = !1, this.execute(this.socket.read() || Q), this.readMore());
		}
		readMore() {
			for (; !this.paused && this.ptr;) {
				let e = this.socket.read();
				if (e === null) break;
				this.execute(e);
			}
		}
		execute(e) {
			o($ === null), o(this.ptr != null), o(!this.paused);
			let { socket: t, llhttp: n } = this;
			e.length > at && (ot && n.free(ot), at = Math.ceil(e.length / 4096) * 4096, ot = n.malloc(at)), new Uint8Array(n.memory.buffer, ot, at).set(e);
			try {
				let r;
				try {
					it = e, $ = this, r = n.llhttp_execute(this.ptr, ot, e.length);
				} finally {
					$ = null, it = null;
				}
				if (r !== Z.ERROR.OK) {
					let i = e.subarray(n.llhttp_get_error_pos(this.ptr) - ot);
					if (r === Z.ERROR.PAUSED_UPGRADE) this.onUpgrade(i);
					else if (r === Z.ERROR.PAUSED) this.paused = !0, t.unshift(i);
					else throw this.createError(r, i);
				}
			} catch (e) {
				s.destroy(t, e);
			}
		}
		finish() {
			o($ === null), o(this.ptr != null);
			let { llhttp: e } = this, t;
			if (this.paused) {
				let t;
				do
					e.llhttp_resume(this.ptr), this.paused = !1, t = this.socket.read() || Q, this.execute(t);
				while (this.paused && t.length > 0);
				this.paused &&= (e.llhttp_resume(this.ptr), !1);
			}
			try {
				$ = this, t = e.llhttp_finish(this.ptr);
			} finally {
				$ = null;
			}
			return t === Z.ERROR.OK ? null : t === Z.ERROR.PAUSED || t === Z.ERROR.PAUSED_UPGRADE ? (this.paused = !0, null) : this.createError(t, Q);
		}
		createError(e, t) {
			let { llhttp: n, contentLength: r, bytesRead: i } = this;
			if (r && i !== parseInt(r, 10)) return new p();
			let a = n.llhttp_get_error_reason(this.ptr), o = ``;
			if (a) {
				let e = new Uint8Array(n.memory.buffer, a).indexOf(0);
				o = `Response does not match the HTTP/1.1 protocol (` + Buffer.from(n.memory.buffer, a, e).toString() + `)`;
			}
			return new w(o, Z.ERROR[e], t);
		}
		destroy() {
			o($ === null), o(this.ptr != null), this.llhttp.llhttp_free(this.ptr), this.ptr = null, this.timeout && d.clearTimeout(this.timeout), this.timeout = null, this.timeoutValue = null, this.timeoutType = null, this.paused = !1;
		}
		onStatus(e) {
			return this.statusText = e.toString(), 0;
		}
		onMessageBegin() {
			let { socket: e, client: t } = this;
			if (e.destroyed) return -1;
			if (t[j] === 0) return s.destroy(e, new x(`bad response`, s.getSocketInfo(e))), -1;
			let n = t[I][t[V]];
			return n ? (n.onResponseStarted(), 0) : -1;
		}
		onHeaderField(e) {
			let t = this.headers.length;
			return t & 1 ? this.headers[t - 1] = Buffer.concat([this.headers[t - 1], e]) : this.headers.push(e), this.trackHeader(e.length), 0;
		}
		onHeaderValue(e) {
			let t = this.headers.length;
			(t & 1) == 1 ? (this.headers.push(e), t += 1) : this.headers[t - 1] = Buffer.concat([this.headers[t - 1], e]);
			let n = this.headers[t - 2];
			if (n.length === 10) {
				let t = s.bufferToLowerCasedHeaderName(n);
				t === `keep-alive` ? this.keepAlive += e.toString() : t === `connection` && (this.connection += e.toString());
			} else n.length === 14 && s.bufferToLowerCasedHeaderName(n) === `content-length` && (this.contentLength += e.toString());
			return this.trackHeader(e.length), 0;
		}
		trackHeader(e) {
			this.headersSize += e, this.headersSize >= this.headersMaxSize && s.destroy(this.socket, new _());
		}
		onUpgrade(e) {
			let { upgrade: t, client: n, socket: r, headers: i, statusCode: a, statusText: c } = this;
			o(t), o(n[U] === r), o(!r.destroyed), o(!this.paused), o(!(i.length & 1));
			let l = n[I][n[V]];
			o(l), o(l.upgrade || l.method === `CONNECT`), this.statusCode = 0, this.statusText = ``, this.shouldKeepAlive = !1, this.headers = [], this.headersSize = 0, r.unshift(e), r[k].destroy(), r[k] = null, r[O] = null, r[H] = null, le(r), n[U] = null, n[oe] = null, n[I][n[V]++] = null, n.emit(`disconnect`, n[E], [n], new S(`upgrade`));
			try {
				l.onUpgrade(a, i, r, c);
			} catch (e) {
				s.errorRequest(n, l, e), s.destroy(r, e);
			}
			n[X]();
		}
		onHeadersComplete(e, t, n) {
			let { client: r, socket: i, headers: a, statusText: c } = this;
			if (i.destroyed) return -1;
			if (r[j] === 0) return s.destroy(i, new x(`bad response`, s.getSocketInfo(i))), -1;
			let l = r[I][r[V]];
			if (!l) return -1;
			if (o(!this.upgrade), o(this.statusCode < 200), e === 100) return s.destroy(i, new x(`bad response`, s.getSocketInfo(i))), -1;
			if (t && !l.upgrade) return s.destroy(i, new x(`bad upgrade`, s.getSocketInfo(i))), -1;
			if (o(this.timeoutType === 3), this.statusCode = e, this.shouldKeepAlive = n || l.method === `HEAD` && !i[D] && this.connection.toLowerCase() === `keep-alive`, this.statusCode >= 200) {
				let e = l.bodyTimeout == null ? r[J] : l.bodyTimeout;
				this.setTimeout(e, 5);
			} else this.timeout && this.timeout.refresh && this.timeout.refresh();
			if (l.method === `CONNECT` || t) return o(r[j] === 1), this.upgrade = !0, 2;
			if (o(!(this.headers.length & 1)), this.headers = [], this.headersSize = 0, this.shouldKeepAlive && r[ee]) {
				let e = this.keepAlive ? s.parseKeepAliveTimeout(this.keepAlive) : null;
				if (e != null) {
					let t = Math.min(e - r[te], r[K]);
					t <= 0 ? i[D] = !0 : r[W] = t;
				} else r[W] = r[R];
			} else i[D] = !0;
			let u = l.onHeaders(e, a, this.resume, c) === !1;
			return l.aborted ? -1 : l.method === `HEAD` || e < 200 ? 1 : (i[A] && (i[A] = !1, r[X]()), u ? Z.ERROR.PAUSED : 0);
		}
		onBody(e) {
			let { client: t, socket: n, statusCode: r, maxResponseSize: i } = this;
			if (n.destroyed) return -1;
			let a = t[I][t[V]];
			return o(a), o(this.timeoutType === 5), this.timeout && this.timeout.refresh && this.timeout.refresh(), o(r >= 200), i > -1 && this.bytesRead + e.length > i ? (s.destroy(n, new T()), -1) : (this.bytesRead += e.length, a.onData(e) === !1 ? Z.ERROR.PAUSED : 0);
		}
		onMessageComplete() {
			let { client: e, socket: t, statusCode: n, upgrade: r, headers: i, contentLength: a, bytesRead: c, shouldKeepAlive: l } = this;
			if (t.destroyed && (!n || l)) return -1;
			if (r) return 0;
			o(n >= 100), o(!(this.headers.length & 1));
			let u = e[I][e[V]];
			return o(u), this.statusCode = 0, this.statusText = ``, this.bytesRead = 0, this.contentLength = ``, this.keepAlive = ``, this.connection = ``, this.headers = [], this.headersSize = 0, n < 200 ? 0 : u.method !== `HEAD` && a && c !== parseInt(a, 10) ? (s.destroy(t, new p()), -1) : (u.onComplete(i), e[I][e[V]++] = null, t[et] = e[N] === 0, t[F] ? (o(e[j] === 0), s.destroy(t, new S(`reset`)), Z.ERROR.PAUSED) : !l || t[D] && e[j] === 0 ? (s.destroy(t, new S(`reset`)), Z.ERROR.PAUSED) : (e[ee] == null || e[ee] === 1 ? setImmediate(e[X]) : e[X](), 0));
		}
	};
	function ct(e) {
		let t = e.deref();
		if (!t) return;
		let { socket: n, timeoutType: r, client: i, paused: a } = t;
		r === 3 ? (!n[F] || n.writableNeedDrain || i[j] > 1) && (o(!a, `cannot be paused while waiting for headers`), s.destroy(n, new g())) : r === 5 ? a || s.destroy(n, new C()) : r === 8 && (o(i[j] === 0 && i[W]), s.destroy(n, new S(`socket idle timeout`)));
	}
	function lt(e) {
		let t = this[k];
		if (e.code === `ECONNRESET` && t.statusCode && !t.shouldKeepAlive) {
			let e = t.finish();
			e && (this[H] = e, this[O][ae](e));
		} else this[H] = e, this[O][ae](e);
	}
	function ut() {
		this[k]?.readMore();
	}
	function dt() {
		let e = this[k];
		if (e.statusCode && !e.shouldKeepAlive) {
			let t = e.finish();
			t && s.destroy(this, t);
		} else s.destroy(this, new x(`other side closed`, s.getSocketInfo(this)));
	}
	function en() {
		let e = this[k];
		nn(this), e && (!this[H] && e.statusCode && !e.shouldKeepAlive && (this[H] = e.finish() || this[H]), this[k].destroy(), this[k] = null);
		let t = this[H] || new x(`closed`, s.getSocketInfo(this)), n = this[O];
		if (n[U] = null, n[oe] = null, n.destroyed) {
			o(n[N] === 0);
			let e = n[I].splice(n[V]);
			for (let r = 0; r < e.length; r++) {
				let i = e[r];
				s.errorRequest(n, i, t);
			}
		} else if (n[j] > 0 && t.code !== `UND_ERR_INFO`) {
			let e = n[I][n[V]];
			n[I][n[V]++] = null, s.errorRequest(n, e, t);
		}
		n[B] = n[V], o(n[j] === 0), n.emit(`disconnect`, n[E], [n], t), n[X]();
	}
	function tn() {
		this[se] = !0;
	}
	function nn(e) {
		e[de] && (clearImmediate(e[de]), e[de] = null), e[ue] = 0;
	}
	function rn(e, t, n, r, i, a, c, l) {
		try {
			t ? s.isBuffer(t) && (o(a === t.byteLength, `buffer body must have content length`), i.cork(), i.write(`${c}content-length: ${a}\r
\r
`, `latin1`), i.write(t), i.uncork(), r.onBodySent(t), !l && r.reset !== !1 && (i[D] = !0)) : a === 0 ? i.write(`${c}content-length: 0\r
\r
`, `latin1`) : (o(a === null, `no body must not have content length`), i.write(`${c}\r
`, `latin1`)), r.onRequestSent(), n[X]();
		} catch (t) {
			e(t);
		}
	}
	async function an(e, t, n, r, i, a, s, c) {
		o(a === t.size, `blob body must have content length`);
		try {
			if (a != null && a !== t.size) throw new f();
			let e = Buffer.from(await t.arrayBuffer());
			i.cork(), i.write(`${s}content-length: ${a}\r
\r
`, `latin1`), i.write(e), i.uncork(), r.onBodySent(e), r.onRequestSent(), !c && r.reset !== !1 && (i[D] = !0), n[X]();
		} catch (t) {
			e(t);
		}
	}
	async function on(e, t, n, r, i, a, s, c) {
		o(a !== 0 || n[j] === 0, `iterator body cannot be pipelined`);
		let l = null;
		function u() {
			if (l) {
				let e = l;
				l = null, e();
			}
		}
		let d = () => new Promise((e, t) => {
			o(l === null), i[H] ? t(i[H]) : l = e;
		});
		i.on(`close`, u).on(`drain`, u);
		let f = new sn({
			abort: e,
			socket: i,
			request: r,
			contentLength: a,
			client: n,
			expectsPayload: c,
			header: s
		});
		try {
			for await (let e of t) {
				if (i[H]) throw i[H];
				f.write(e) || await d();
			}
			f.end();
		} catch (e) {
			f.destroy(e);
		} finally {
			i.off(`close`, u).off(`drain`, u);
		}
	}
	var sn = class {
		constructor({ abort: e, socket: t, request: n, contentLength: r, client: i, expectsPayload: a, header: o }) {
			this.socket = t, this.request = n, this.contentLength = r, this.client = i, this.bytesWritten = 0, this.expectsPayload = a, this.header = o, this.abort = e, t[F] = !0;
		}
		write(e) {
			let { socket: t, request: n, contentLength: r, client: i, bytesWritten: a, expectsPayload: o, header: s } = this;
			if (t[H]) throw t[H];
			if (t.destroyed) return !1;
			let c = Buffer.byteLength(e);
			if (!c) return !0;
			if (r !== null && a + c > r) {
				if (i[Y]) throw new f();
				process.emitWarning(new f());
			}
			t.cork(), a === 0 && (!o && n.reset !== !1 && (t[D] = !0), r === null ? t.write(`${s}transfer-encoding: chunked\r
`, `latin1`) : t.write(`${s}content-length: ${r}\r
\r
`, `latin1`)), r === null && t.write(`\r
${c.toString(16)}\r
`, `latin1`), this.bytesWritten += c;
			let l = t.write(e);
			return t.uncork(), n.onBodySent(e), l || t[k].timeout && t[k].timeoutType === 3 && t[k].timeout.refresh && t[k].timeout.refresh(), l;
		}
		end() {
			let { socket: e, contentLength: t, client: n, bytesWritten: r, expectsPayload: i, header: a, request: o } = this;
			if (o.onRequestSent(), e[F] = !1, e[H]) throw e[H];
			if (!e.destroyed) {
				if (r === 0 ? i ? e.write(`${a}content-length: 0\r
\r
`, `latin1`) : e.write(`${a}\r
`, `latin1`) : t === null && e.write(`\r
0\r
\r
`, `latin1`), t !== null && r !== t) {
					if (n[Y]) throw new f();
					process.emitWarning(new f());
				}
				e[k].timeout && e[k].timeoutType === 3 && e[k].timeout.refresh && e[k].timeout.refresh(), n[X]();
			}
		}
		destroy(e) {
			let { socket: t, client: n, abort: r } = this;
			t[F] = !1, e && (o(n[j] <= 1, `pipeline should only contain this request`), r(e));
		}
	};
	t.exports = function(e, t) {
		if (e[U] = t, rt ||= function() {
			let e = process.env.JEST_WORKER_ID ? y$1() : void 0, t, n = !0;
			if (process.arch === `riscv64`) n = !1;
			else if (process.arch === `ppc64`) {
				let [e, t] = process.versions.node.split(`.`).map((e) => parseInt(e, 10));
				(e < 24 || e === 24 && t < 12) && (n = !1);
			}
			if (process.env.UNDICI_NO_WASM_SIMD === `1` ? n = !1 : process.env.UNDICI_NO_WASM_SIMD === `0` && (n = !0), n) try {
				t = new WebAssembly.Module(b());
			} catch {}
			return t ||= new WebAssembly.Module(e || y$1()), new WebAssembly.Instance(t, { env: {
				wasm_on_url: (e, t, n) => 0,
				wasm_on_status: (e, t, n) => {
					o($.ptr === e);
					let r = t - ot + it.byteOffset;
					return $.onStatus(new ce(it.buffer, r, n));
				},
				wasm_on_message_begin: (e) => (o($.ptr === e), $.onMessageBegin()),
				wasm_on_header_field: (e, t, n) => {
					o($.ptr === e);
					let r = t - ot + it.byteOffset;
					return $.onHeaderField(new ce(it.buffer, r, n));
				},
				wasm_on_header_value: (e, t, n) => {
					o($.ptr === e);
					let r = t - ot + it.byteOffset;
					return $.onHeaderValue(new ce(it.buffer, r, n));
				},
				wasm_on_headers_complete: (e, t, n, r) => (o($.ptr === e), $.onHeadersComplete(t, n === 1, r === 1)),
				wasm_on_body: (e, t, n) => {
					o($.ptr === e);
					let r = t - ot + it.byteOffset;
					return $.onBody(new ce(it.buffer, r, n));
				},
				wasm_on_message_complete: (e) => (o($.ptr === e), $.onMessageComplete())
			} });
		}(), t.errored) throw t.errored;
		if (t.destroyed) throw new x(`destroyed`);
		return t[L] = !1, t[F] = !1, t[D] = !1, t[A] = !1, t[ue] = 0, t[de] = null, t[et] = !1, t[k] = new st(e, t, rt), s.addListener(t, `error`, lt), s.addListener(t, `readable`, ut), s.addListener(t, `end`, dt), s.addListener(t, `close`, en), t[se] = !1, t.on(`close`, tn), {
			version: `h1`,
			defaultPipelining: 1,
			write(t) {
				return function(e, t) {
					var n;
					let { method: r, path: i, host: a, upgrade: c, blocking: u, reset: d } = t, { body: p, headers: g, contentLength: _ } = t, v = r === `PUT` || r === `POST` || r === `PATCH` || r === `QUERY` || r === `PROPFIND` || r === `PROPPATCH`;
					if (s.isFormDataLike(p)) {
						nt ||= M().extractBody;
						let [e, n] = nt(p);
						t.contentType ?? g.push(`content-type`, n), p = e.stream, _ = e.length;
					} else if (s.isBlobLike(p) && t.contentType == null) {
						let n = p.type;
						if (n) {
							let r = `${n}`;
							if (!s.isValidHeaderValue(r)) return s.errorRequest(e, t, new h(`invalid content-type header`)), !1;
							g.push(`content-type`, r);
						}
					}
					p && typeof p.read == `function` && p.read(0);
					let y = s.bodyLength(p);
					if ((_ = y ?? _) === null && (_ = t.contentLength), _ === 0 && !v && (_ = null), (n = r) !== `GET` && n !== `HEAD` && n !== `OPTIONS` && n !== `TRACE` && n !== `CONNECT` && _ > 0 && t.contentLength !== null && t.contentLength !== _) {
						if (e[Y]) return s.errorRequest(e, t, new f()), !1;
						process.emitWarning(new f());
					}
					let b = e[U];
					nn(b);
					let x = (n) => {
						t.aborted || t.completed || (s.errorRequest(e, t, n || new m()), s.destroy(p), s.destroy(b, new S(`aborted`)));
					};
					try {
						t.onConnect(x);
					} catch (n) {
						s.errorRequest(e, t, n);
					}
					if (t.aborted) return !1;
					r === `HEAD` && (b[D] = !0), (c || r === `CONNECT`) && (b[D] = !0), d != null && (b[D] = d), e[ne] && b[re]++ >= e[ne] && (b[D] = !0), u && (b[A] = !0), function(e, t) {
						if (typeof e.setTypeOfService != `function`) return;
						let n = t.typeOfService;
						if (n !== void 0 && e[tt] !== n) try {
							e.setTypeOfService(n), e[tt] = n;
						} catch {}
					}(b, t);
					let C = `${r} ${i} HTTP/1.1\r
`;
					if (C += typeof a == `string` ? `host: ${a}\r
` : e[z], c ? C += `connection: upgrade\r
upgrade: ${c}\r
` : e[ee] && !b[D] ? C += `connection: keep-alive\r
` : C += `connection: close\r
`, Array.isArray(g)) for (let e = 0; e < g.length; e += 2) {
						let t = g[e + 0], n = g[e + 1];
						if (Array.isArray(n)) for (let e = 0; e < n.length; e++) C += `${t}: ${n[e]}\r
`;
						else C += `${t}: ${n}\r
`;
					}
					return l.sendHeaders.hasSubscribers && l.sendHeaders.publish({
						request: t,
						headers: C,
						socket: b
					}), !p || y === 0 ? rn(x, null, e, t, b, _, C, v) : s.isBuffer(p) ? rn(x, p, e, t, b, _, C, v) : s.isBlobLike(p) ? typeof p.stream == `function` ? on(x, p.stream(), e, t, b, _, C, v) : an(x, p, e, t, b, _, C, v) : s.isStream(p) ? function(e, t, n, r, i, a, c, l) {
						o(a !== 0 || n[j] === 0, `stream body cannot be pipelined`);
						let u = !1, d = new sn({
							abort: e,
							socket: i,
							request: r,
							contentLength: a,
							client: n,
							expectsPayload: l,
							header: c
						}), f = function(e) {
							if (!u) try {
								!d.write(e) && this.pause && this.pause();
							} catch (e) {
								s.destroy(this, e);
							}
						}, p = function() {
							u || t.resume && t.resume();
						}, h = function() {
							if (queueMicrotask(() => {
								t.removeListener(`error`, g);
							}), !u) {
								let e = new m();
								queueMicrotask(() => g(e));
							}
						}, g = function(e) {
							if (!u) {
								if (u = !0, o(i.destroyed || i[F] && n[j] <= 1), i.off(`drain`, p).off(`error`, g), t.removeListener(`data`, f).removeListener(`end`, g).removeListener(`close`, h), !e) try {
									d.end();
								} catch (t) {
									e = t;
								}
								d.destroy(e), e && (e.code !== `UND_ERR_INFO` || e.message !== `reset`) ? s.destroy(t, e) : s.destroy(t);
							}
						};
						t.on(`data`, f).on(`end`, g).on(`error`, g).on(`close`, h), t.resume && t.resume(), i.on(`drain`, p).on(`error`, g), t.errorEmitted ?? t.errored ? setImmediate(g, t.errored) : (t.endEmitted ?? t.readableEnded) && setImmediate(g, null), (t.closeEmitted ?? t.closed) && setImmediate(h);
					}(x, p, e, t, b, _, C, v) : s.isIterable(p) ? on(x, p, e, t, b, _, C, v) : o(!1), !0;
				}(e, t);
			},
			resume() {
				(function(e) {
					let t = e[U];
					if (t && !t.destroyed) {
						if (e[P] === 0 ? !t[L] && t.unref && (t.unref(), t[L] = !0) : t[L] && t.ref && (t.ref(), t[L] = !1), e[j] === 0 && e[N] > 0 && t[et]) {
							if (t[ue] === 0) {
								(function(e, t) {
									t[ue] = 1, t[de] = setImmediate(() => {
										t[de] = null, t[ue] = 2, e[U] === t && !t.destroyed && e[X]();
									});
								})(e, t), t[k].readMore(), t.destroyed;
								return;
							}
							if (t[ue] === 1) {
								t[k].readMore(), t.destroyed;
								return;
							}
						}
						if (e[j] === 0 && (t[k].readMore(), t.destroyed)) return;
						if (e[P] === 0) t[k].timeoutType !== 8 && t[k].setTimeout(e[W], 8);
						else if (e[j] > 0 && t[k].statusCode < 200 && t[k].timeoutType !== 3) {
							let n = e[I][e[V]], r = n.headersTimeout == null ? e[q] : n.headersTimeout;
							t[k].setTimeout(r, 3);
						}
					}
				})(e);
			},
			destroy(e, n) {
				t[se] ? queueMicrotask(n) : (t.on(`close`, n), t.destroy(e));
			},
			get destroyed() {
				return t.destroyed;
			},
			busy(n) {
				return !!(t[F] || t[D] || t[A] || t[ue] === 1 || n && (e[j] > 0 && !n.idempotent || e[j] > 0 && (n.upgrade || n.method === `CONNECT`) || e[j] > 0 && s.bodyLength(n.body) !== 0 && (s.isStream(n.body) || s.isAsyncIterable(n.body) || s.isFormDataLike(n.body))));
			}
		};
	};
})), P = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:assert`), { pipeline: o } = (/* @__PURE__ */ n())(`node:stream`), s = c(), { RequestContentLengthMismatchError: l, RequestAbortedError: d, SocketError: f, InformationalError: p, InvalidArgumentError: m, HeadersTimeoutError: h, BodyTimeoutError: g } = a(), { kUrl: _, kReset: v, kClient: y, kRunning: b, kPending: x, kQueue: S, kPendingIdx: C, kRunningIdx: w, kError: T, kSocket: E, kStrictContentLength: D, kOnError: O, kMaxConcurrentStreams: k, kPingInterval: A, kHTTP2Session: j, kHTTP2InitialWindowSize: N, kHTTP2ConnectionWindowSize: P, kResume: F, kSize: I, kHTTPContext: L, kClosed: R, kBodyTimeout: z, kHeadersTimeout: B, kEnableConnectProtocol: V, kRemoteSettings: H, kHTTP2Stream: ee, kHTTP2SessionState: U } = r(), { channels: W } = u(), G = Symbol(`open streams`), K = Symbol(`held replay attempts`), te, q;
	try {
		q = (/* @__PURE__ */ n())(`node:http2`);
	} catch {
		q = { constants: {} };
	}
	let { constants: { HTTP2_HEADER_AUTHORITY: J, HTTP2_HEADER_METHOD: Y, HTTP2_HEADER_PATH: ne, HTTP2_HEADER_SCHEME: re, HTTP2_HEADER_CONTENT_LENGTH: ie, HTTP2_HEADER_EXPECT: ae, HTTP2_HEADER_STATUS: X, HTTP2_HEADER_PROTOCOL: oe, NGHTTP2_REFUSED_STREAM: se, NGHTTP2_CANCEL: Z } } = q;
	function Q(e) {
		let t = [];
		for (let [n, r] of Object.entries(e)) if (Array.isArray(r)) for (let e of r) t.push(Buffer.from(n), Buffer.from(e));
		else t.push(Buffer.from(n), Buffer.from(r));
		return t;
	}
	function ce(e) {
		try {
			typeof this.setLocalWindowSize == `function` && this.setLocalWindowSize(e);
		} catch {}
	}
	function le(e) {
		if (this[y][k] = e.maxConcurrentStreams ?? this[y][k], this[H] === !0 && this[V] === !0 && e.enableConnectProtocol === !1) {
			let e = new p(`HTTP/2: Server disabled extended CONNECT protocol against RFC-8441`);
			this[E][T] = e, this[y][O](e);
		} else this[V] = e.enableConnectProtocol ?? this[V], this[H] = !0, this[y][F]();
	}
	function ue(e) {
		let t = e[U];
		(e.closed || e.destroyed) && t.ping.interval != null ? (clearInterval(t.ping.interval), t.ping.interval = null) : e.ping(function(e, t) {
			let n = this[y], r = this[y];
			if (e != null) {
				let t = new p(`HTTP/2: "PING" errored - type ${e.message}`);
				r[T] = t, n[O](t);
			} else n.emit(`ping`, t);
		}.bind(e));
	}
	function de(e) {
		this[E][T] = e, this[y][O](e);
	}
	function et(e, t, n) {
		if (n === 0) {
			let n = new p(`HTTP/2: "frameError" received - type ${e}, code ${t}`);
			this[E][T] = n, this[y][O](n);
		}
	}
	function tt() {
		let e = new f(`other side closed`, s.getSocketInfo(this[E]));
		this.destroy(e), s.destroy(this[E], e);
	}
	function nt(e, t, n = !1) {
		let r = e[S], i = e[w];
		if (i < e[C] && r[i] === t) {
			r[i] = null, e[w] = i + 1;
			return;
		}
		let a = r.indexOf(t, i);
		a === -1 || a >= e[C] || (r.splice(a, 1), e[C]--, n && e[C] < e[w] && (e[C] = e[w]));
	}
	function rt(e) {
		let t = (e[K] ?? 0) + 1;
		return e[K] = t, t <= 1;
	}
	function $(e) {
		let t = this[T] || new f(`HTTP/2: "GOAWAY" frame received with code ${e}`, s.getSocketInfo(this[E])), n = this[y];
		if (n[E] = null, n[L] = null, this.close(), this[j] = null, s.destroy(this[E], t), n[w] < n[S].length) {
			let e = n[S][n[w]];
			n[S][n[w]++] = null, e != null && s.errorRequest(n, e, t), n[C] = n[w];
		}
		i(n[b] === 0), n.emit(`disconnect`, n[_], [n], t), n.emit(`connectionError`, n[_], [n], t), n[F]();
	}
	function it() {
		let { [y]: e, [U]: t } = this, { [E]: n } = e, r = this[E][T] || this[T] || new f(`closed`, s.getSocketInfo(n));
		if (e[E] = null, e[L] = null, t.ping.interval != null && (clearInterval(t.ping.interval), t.ping.interval = null), e.destroyed) {
			i(e[x] === 0);
			let t = e[S].splice(e[w]);
			for (let n = 0; n < t.length; n++) {
				let i = t[n];
				i != null && s.errorRequest(e, i, r);
			}
		}
	}
	function at() {
		let e = this[T] || new f(`closed`, s.getSocketInfo(this)), t = this[j][y];
		t[E] = null, t[L] = null, this[j] !== null && this[j].destroy(e);
		let n = t[b] === 0;
		t[C] = t[w], i(t[b] === 0), n && function(e, t) {
			let n = e[S], r = [], i = e[C];
			for (let t = e[C]; t < n.length; t++) {
				let e = n[t];
				e != null && !rt(e) ? r.push(e) : n[i++] = e;
			}
			n.length = i;
			for (let n = 0; n < r.length; n++) s.errorRequest(e, r[n], t);
		}(t, e), t.emit(`disconnect`, t[_], [t], e), t[F]();
	}
	function ot(e) {
		this[T] = e, this[y][O](e);
	}
	function st() {
		s.destroy(this, new f(`other side closed`, s.getSocketInfo(this)));
	}
	function ct() {
		this[R] = !0;
	}
	function lt(e, t, n, r, a, o, c, l) {
		try {
			n != null && s.isBuffer(n) && (i(c === n.byteLength, `buffer body must have content length`), t.cork(), t.write(n), t.uncork(), t.end(), a.onBodySent(n)), l || (o[v] = !0), a.onRequestSent(), r[F]();
		} catch (t) {
			e(t);
		}
	}
	async function ut(e, t, n, r, a, o, s, c) {
		i(s === n.size, `blob body must have content length`);
		try {
			if (s != null && s !== n.size) throw new l();
			let e = Buffer.from(await n.arrayBuffer());
			t.cork(), t.write(e), t.uncork(), t.end(), a.onBodySent(e), a.onRequestSent(), c || (o[v] = !0), r[F]();
		} catch (t) {
			e(t);
		}
	}
	async function dt(e, t, n, r, a, o, s, c) {
		i(s !== 0 || r[b] === 0, `iterator body cannot be pipelined`);
		let l = null;
		function u() {
			if (l) {
				let e = l;
				l = null, e();
			}
		}
		let d = () => new Promise((e, t) => {
			i(l === null), o[T] ? t(o[T]) : l = e;
		});
		t.on(`close`, u).on(`drain`, u);
		try {
			for await (let e of n) {
				if (o[T]) throw o[T];
				let n = t.write(e);
				a.onBodySent(e), n || await d();
			}
			t.end(), a.onRequestSent(), c || (o[v] = !0), r[F]();
		} catch (t) {
			e(t);
		} finally {
			t.off(`close`, u).off(`drain`, u);
		}
	}
	t.exports = function(e, t) {
		e[E] = t;
		let n = e[N], r = e[P], a = q.connect(e[_], {
			createConnection: () => t,
			peerMaxConcurrentStreams: e[k],
			settings: {
				enablePush: !1,
				...n == null ? null : { initialWindowSize: n }
			}
		});
		return e[E] = t, a[G] = 0, a[y] = e, a[E] = t, a[U] = { ping: { interval: e[A] === 0 ? null : setInterval(ue, e[A], a).unref() } }, a[V] = !1, a[H] = !1, r && s.addListener(a, `connect`, ce.bind(a, r)), s.addListener(a, `error`, de), s.addListener(a, `frameError`, et), s.addListener(a, `end`, tt), s.addListener(a, `goaway`, $), s.addListener(a, `close`, it), s.addListener(a, `remoteSettings`, le), a.unref(), e[j] = a, t[j] = a, s.addListener(t, `error`, ot), s.addListener(t, `end`, st), s.addListener(t, `close`, at), t[R] = !1, t.on(`close`, ct), {
			version: `h2`,
			defaultPipelining: 1 / 0,
			write(t) {
				return function(e, t) {
					var n;
					let r = t.headersTimeout ?? e[B], a = t.bodyTimeout ?? e[z], c = e[j], { method: u, path: f, host: y, upgrade: x, expectContinue: S, signal: C, protocol: w, headers: T } = t, { body: k } = t;
					if (x != null && x !== `websocket`) return s.errorRequest(e, t, new m(`Custom upgrade "${x}" not supported over HTTP/2`)), !1;
					let A = {};
					for (let e = 0; e < T.length; e += 2) {
						let t = T[e + 0], n = T[e + 1];
						if (t === `cookie`) A[t] = A[t] == null ? n : Array.isArray(A[t]) ? (A[t].push(n), A[t]) : [A[t], n];
						else if (Array.isArray(n)) for (let e = 0; e < n.length; e++) A[t] ? A[t] += `, ${n[e]}` : A[t] = n[e];
						else A[t] ? A[t] += `, ${n}` : A[t] = n;
					}
					let N = null, { hostname: P, port: I } = e[_];
					A[J] = y || `${P}${I ? `:${I}` : ``}`, A[Y] = u;
					let L = (n) => {
						t.aborted || t.completed || (n ||= new d(), s.errorRequest(e, t, n), N != null && (N.removeAllListeners(`data`), N.close(), e[O](n), nt(e, t), e[F]()), s.destroy(k, n));
					};
					try {
						t.onConnect(L);
					} catch (n) {
						s.errorRequest(e, t, n);
					}
					if (t.aborted) return !1;
					if (x || u === `CONNECT`) return c.ref(), x === `websocket` ? c[V] === !1 ? (s.errorRequest(e, t, new p(`HTTP/2: Extended CONNECT protocol not supported by server`)), c.unref(), !1) : (A[Y] = `CONNECT`, A[oe] = `websocket`, A[ne] = f, w === `ws:` || w === `wss:` ? A[re] = w === `ws:` ? `http` : `https` : A[re] = w === `http:` ? `http` : `https`, N = c.request(A, {
						endStream: !1,
						signal: C
					}), N[ee] = !0, ++c[G], N.once(`response`, (n, r) => {
						let { [X]: i, ...a } = n;
						try {
							t.onUpgrade(i, Q(a), N);
						} catch (e) {
							L(e);
							return;
						}
						nt(e, t);
					}), N.on(`error`, () => {
						(N.rstCode === se || N.rstCode === Z) && L(new p(`HTTP/2: "stream error" received - code ${N.rstCode}`));
					}), N.once(`close`, () => {
						--c[G], c[G] === 0 && c.unref();
					}), N.setTimeout(r), !0) : (N = c.request(A, {
						endStream: !1,
						signal: C
					}), N[ee] = !0, ++c[G], N.on(`response`, (n) => {
						let { [X]: r, ...i } = n;
						try {
							t.onUpgrade(r, Q(i), N);
						} catch (e) {
							L(e);
							return;
						}
						nt(e, t);
					}), N.on(`error`, L), N.once(`close`, () => {
						--c[G], c[G] === 0 && c.unref();
					}), N.setTimeout(r), !0);
					A[ne] = f, A[re] = w === `http:` ? `http` : `https`;
					let R = u === `PUT` || u === `POST` || u === `PATCH`;
					k && typeof k.read == `function` && k.read(0);
					let H = s.bodyLength(k);
					if (s.isFormDataLike(k)) {
						te ??= M().extractBody;
						let [e, t] = te(k);
						A[`content-type`] = t, k = e.stream, H = e.length;
					}
					if (H ??= t.contentLength, R || (H = null), (n = u) !== `GET` && n !== `HEAD` && n !== `OPTIONS` && n !== `TRACE` && n !== `CONNECT` && H > 0 && t.contentLength != null && t.contentLength !== H) {
						if (e[D]) return s.errorRequest(e, t, new l()), !1;
						process.emitWarning(new l());
					}
					if (H != null && (i(k || H === 0, `no body must not have content length`), A[ie] = `${H}`), c.ref(), W.sendHeaders.hasSubscribers) {
						let e = ``;
						for (let t in A) e += `${t}: ${A[t]}\r
`;
						W.sendHeaders.publish({
							request: t,
							headers: e,
							socket: c[E]
						});
					}
					let U = u === `GET` || u === `HEAD` || k === null;
					S ? (A[ae] = `100-continue`, N = c.request(A, {
						endStream: U,
						signal: C
					}), N[ee] = !0, N.once(`continue`, q)) : (N = c.request(A, {
						endStream: U,
						signal: C
					}), N[ee] = !0, q()), ++c[G], N.setTimeout(r);
					let K = !1;
					return N.once(`response`, (e) => {
						let { [X]: n, ...r } = e;
						t.onResponseStarted(), K = !0, N.setTimeout(a), t.aborted ? N.removeAllListeners(`data`) : (t.onHeaders(Number(n), Q(r), N.resume.bind(N), ``) === !1 && N.pause(), N.on(`data`, (e) => {
							t.aborted || t.completed || t.onData(e) === !1 && N.pause();
						}));
					}), N.once(`end`, () => {
						N.removeAllListeners(`data`), K ? (!t.aborted && !t.completed && t.onComplete({}), nt(e, t)) : (L(new p(`HTTP/2: stream half-closed (remote)`)), nt(e, t, !0)), e[F]();
					}), N.once(`close`, () => {
						N.removeAllListeners(`data`), --c[G], c[G] === 0 && c.unref(), !t.aborted && !t.completed && L(new p(`HTTP/2: stream closed before the response was complete`));
					}), N.once(`error`, function(e) {
						N.removeAllListeners(`data`), L(e);
					}), N.once(`frameError`, (e, t) => {
						N.removeAllListeners(`data`), L(new p(`HTTP/2: "frameError" received - type ${e}, code ${t}`));
					}), N.on(`aborted`, () => {
						N.removeAllListeners(`data`);
					}), N.on(`timeout`, () => {
						let e = K ? new g(`HTTP/2: "body timeout after ${a}"`) : new h(`HTTP/2: "headers timeout after ${r}"`);
						N.removeAllListeners(`data`), --c[G], c[G] === 0 && c.unref(), L(e);
					}), N.once(`trailers`, (e) => {
						t.aborted || t.completed || (N.removeAllListeners(`data`), t.onComplete(e));
					}), !0;
					function q() {
						!k || H === 0 ? lt(L, N, null, e, t, e[E], H, R) : s.isBuffer(k) ? lt(L, N, k, e, t, e[E], H, R) : s.isBlobLike(k) ? typeof k.stream == `function` ? dt(L, N, k.stream(), e, t, e[E], H, R) : ut(L, N, k, e, t, e[E], H, R) : s.isStream(k) ? function(e, t, n, r, a, c, l, u) {
							i(u !== 0 || c[b] === 0, `stream body cannot be pipelined`);
							let d = o(a, r, (r) => {
								r ? (s.destroy(d, r), e(r)) : (s.removeAllListeners(d), l.onRequestSent(), n || (t[v] = !0), c[F]());
							});
							s.addListener(d, `data`, function(e) {
								l.onBodySent(e);
							});
						}(L, e[E], R, N, k, e, t, H) : s.isIterable(k) ? dt(L, N, k, e, t, e[E], H, R) : i(!1);
					}
				}(e, t);
			},
			resume() {
				{
					let t = e, n = t[E];
					n?.destroyed === !1 && (t[I] === 0 ? (n.unref(), t[j].unref()) : (n.ref(), t[j].ref()));
				}
			},
			destroy(e, n) {
				t[R] ? queueMicrotask(n) : t.destroy(e).on(`close`, n);
			},
			get destroyed() {
				return t.destroyed;
			},
			busy(t) {
				if (t != null) {
					if (e[b] > 0) {
						if (t.idempotent === !1 || (t.upgrade === `websocket` || t.method === `CONNECT`) && a[H] === !1 || s.bodyLength(t.body) !== 0 && (s.isStream(t.body) || s.isAsyncIterable(t.body) || s.isFormDataLike(t.body))) return !0;
					} else return (t.upgrade === `websocket` || t.method === `CONNECT`) && a[H] === !1;
				}
				return !1;
			}
		};
	};
})), F = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:assert`), o = (/* @__PURE__ */ n())(`node:net`), s = (/* @__PURE__ */ n())(`node:http`), f = c(), { ClientStats: p } = l(), { channels: m } = u(), _ = d(), v = h(), { InvalidArgumentError: y, InformationalError: b, ClientDestroyedError: x } = a(), S = g(), { kUrl: C, kServerName: w, kClient: T, kBusy: E, kConnect: D, kResuming: O, kRunning: k, kPending: A, kSize: j, kQueue: M, kConnected: F, kConnecting: I, kNeedDrain: L, kKeepAliveDefaultTimeout: R, kHostHeader: z, kPendingIdx: B, kRunningIdx: V, kError: H, kPipelining: ee, kKeepAliveTimeoutValue: U, kMaxHeadersSize: W, kKeepAliveMaxTimeout: G, kKeepAliveTimeoutThreshold: K, kHeadersTimeout: te, kBodyTimeout: q, kStrictContentLength: J, kConnector: Y, kMaxRequests: ne, kCounter: re, kClose: ie, kDestroy: ae, kDispatch: X, kLocalAddress: oe, kMaxResponseSize: se, kOnError: Z, kHTTPContext: Q, kMaxConcurrentStreams: ce, kHTTP2InitialWindowSize: le, kHTTP2ConnectionWindowSize: ue, kResume: de, kPingInterval: et } = r(), tt = N(), nt = P(), rt = Symbol(`kClosedResolve`), $ = s && s.maxHeaderSize && Number.isInteger(s.maxHeaderSize) && s.maxHeaderSize > 0 ? () => s.maxHeaderSize : () => {
		throw new y(`http module not available or http.maxHeaderSize invalid`);
	}, it = () => {};
	function at(e) {
		return e[ee] ?? e[Q]?.defaultPipelining ?? 1;
	}
	function ot(e, t) {
		if (e[k] === 0 && t.code !== `UND_ERR_INFO` && t.code !== `UND_ERR_SOCKET`) {
			i(e[B] === e[V]);
			let n = e[M].splice(e[V]);
			for (let r = 0; r < n.length; r++) {
				let i = n[r];
				i != null && f.errorRequest(e, i, t);
			}
			i(e[j] === 0);
		}
	}
	function st(e) {
		i(!e[I]), i(!e[Q]);
		let { host: t, hostname: n, protocol: r, port: a } = e[C];
		if (n[0] === `[`) {
			let e = n.indexOf(`]`);
			i(e !== -1);
			let t = n.substring(1, e);
			i(o.isIPv6(t)), n = t;
		}
		e[I] = !0, m.beforeConnect.hasSubscribers && m.beforeConnect.publish({
			connectParams: {
				host: t,
				hostname: n,
				protocol: r,
				port: a,
				version: e[Q]?.version,
				servername: e[w],
				localAddress: e[oe]
			},
			connector: e[Y]
		});
		try {
			e[Y]({
				host: t,
				hostname: n,
				protocol: r,
				port: a,
				servername: e[w],
				localAddress: e[oe]
			}, (o, s) => {
				if (o) ct(e, o, {
					host: t,
					hostname: n,
					protocol: r,
					port: a
				}), e[de]();
				else if (e.destroyed) f.destroy(s.on(`error`, it), new x()), e[de]();
				else {
					i(s);
					try {
						e[Q] = s.alpnProtocol === `h2` ? nt(e, s) : tt(e, s);
					} catch (i) {
						s.destroy().on(`error`, it), ct(e, i, {
							host: t,
							hostname: n,
							protocol: r,
							port: a
						}), e[de]();
						return;
					}
					e[I] = !1, s[re] = 0, s[ne] = e[ne], s[T] = e, s[H] = null, m.connected.hasSubscribers && m.connected.publish({
						connectParams: {
							host: t,
							hostname: n,
							protocol: r,
							port: a,
							version: e[Q]?.version,
							servername: e[w],
							localAddress: e[oe]
						},
						connector: e[Y],
						socket: s
					}), e.emit(`connect`, e[C], [e]), e[de]();
				}
			});
		} catch (i) {
			ct(e, i, {
				host: t,
				hostname: n,
				protocol: r,
				port: a
			}), e[de]();
		}
	}
	function ct(e, t, { host: n, hostname: r, protocol: a, port: o }) {
		if (!e.destroyed) {
			if (e[I] = !1, m.connectError.hasSubscribers && m.connectError.publish({
				connectParams: {
					host: n,
					hostname: r,
					protocol: a,
					port: o,
					version: e[Q]?.version,
					servername: e[w],
					localAddress: e[oe]
				},
				connector: e[Y],
				error: t
			}), t.code === `ERR_TLS_CERT_ALTNAME_INVALID`) for (i(e[k] === 0); e[A] > 0 && e[M][e[B]].servername === e[w];) {
				let n = e[M][e[B]++];
				f.errorRequest(e, n, t);
			}
			else ot(e, t);
			e.emit(`connectionError`, e[C], [e], t);
		}
	}
	function lt(e) {
		e[L] = 0, e.emit(`drain`, e[C], [e]);
	}
	function ut(e, t) {
		e[O] !== 2 && (e[O] = 2, function(e, t) {
			for (;;) {
				if (e.destroyed) {
					i(e[A] === 0);
					return;
				}
				if (e[rt] && !e[j]) {
					e[rt](), e[rt] = null;
					return;
				}
				if (e[Q] && e[Q].resume(), e[E]) e[L] = 2;
				else if (e[L] === 2) {
					t ? (e[L] = 1, queueMicrotask(() => lt(e))) : lt(e);
					continue;
				}
				if (e[A] === 0 || e[k] >= (at(e) || 1)) return;
				let n = e[M][e[B]];
				if (n === null) return;
				if (n.aborted) e[M].splice(e[B], 1);
				else {
					if (e[C].protocol === `https:` && e[w] !== n.servername) {
						if (e[k] > 0) return;
						e[w] = n.servername, e[Q]?.destroy(new b(`servername changed`), () => {
							e[Q] = null, ut(e);
						});
					}
					if (e[I]) return;
					if (!e[Q]) {
						st(e);
						return;
					}
					if (e[Q].destroyed || e[Q].busy(n)) return;
					!n.aborted && e[Q].write(n) ? e[B]++ : e[M].splice(e[B], 1);
				}
			}
		}(e, t), e[O] = 0, e[V] > 256 && (e[M].splice(0, e[V]), e[B] -= e[V], e[V] = 0));
	}
	t.exports = class extends v {
		constructor(e, { maxHeaderSize: t, headersTimeout: n, socketTimeout: r, requestTimeout: i, connectTimeout: a, bodyTimeout: s, idleTimeout: c, keepAlive: l, keepAliveTimeout: u, maxKeepAliveTimeout: d, keepAliveMaxTimeout: p, keepAliveTimeoutThreshold: m, socketPath: h, pipelining: g, tls: _, strictContentLength: v, maxCachedSessions: b, connect: x, maxRequestsPerClient: T, localAddress: E, maxResponseSize: D, autoSelectFamily: k, autoSelectFamilyAttemptTimeout: A, maxConcurrentStreams: j, allowH2: N, useH2c: P, initialWindowSize: F, connectionWindowSize: I, pingInterval: H, webSocket: re, eventSource: ie } = {}) {
			if (l !== void 0) throw new y(`unsupported keepAlive, use pipelining=0 instead`);
			if (r !== void 0) throw new y(`unsupported socketTimeout, use headersTimeout & bodyTimeout instead`);
			if (i !== void 0) throw new y(`unsupported requestTimeout, use headersTimeout & bodyTimeout instead`);
			if (c !== void 0) throw new y(`unsupported idleTimeout, use keepAliveTimeout instead`);
			if (d !== void 0) throw new y(`unsupported maxKeepAliveTimeout, use keepAliveMaxTimeout instead`);
			if (t != null) {
				if (!Number.isInteger(t) || t < 1) throw new y(`invalid maxHeaderSize`);
			} else t = $();
			if (h != null && typeof h != `string`) throw new y(`invalid socketPath`);
			if (a != null && (!Number.isFinite(a) || a < 0)) throw new y(`invalid connectTimeout`);
			if (u != null && (!Number.isFinite(u) || u <= 0)) throw new y(`invalid keepAliveTimeout`);
			if (p != null && (!Number.isFinite(p) || p <= 0)) throw new y(`invalid keepAliveMaxTimeout`);
			if (m != null && !Number.isFinite(m)) throw new y(`invalid keepAliveTimeoutThreshold`);
			if (n != null && (!Number.isInteger(n) || n < 0)) throw new y(`headersTimeout must be a positive integer or zero`);
			if (s != null && (!Number.isInteger(s) || s < 0)) throw new y(`bodyTimeout must be a positive integer or zero`);
			if (x != null && typeof x != `function` && typeof x != `object`) throw new y(`connect must be a function or an object`);
			if (T != null && (!Number.isInteger(T) || T < 0)) throw new y(`maxRequestsPerClient must be a positive number`);
			if (E != null && (typeof E != `string` || o.isIP(E) === 0)) throw new y(`localAddress must be valid string IP address`);
			if (D != null && (!Number.isInteger(D) || D < -1)) throw new y(`maxResponseSize must be a positive number`);
			if (A != null && (!Number.isInteger(A) || A < -1)) throw new y(`autoSelectFamilyAttemptTimeout must be a positive number`);
			if (N != null && typeof N != `boolean`) throw new y(`allowH2 must be a valid boolean value`);
			if (j != null && (typeof j != `number` || j < 1)) throw new y(`maxConcurrentStreams must be a positive integer, greater than 0`);
			if (P != null && typeof P != `boolean`) throw new y(`useH2c must be a valid boolean value`);
			if (F != null && (!Number.isInteger(F) || F < 1)) throw new y(`initialWindowSize must be a positive integer, greater than 0`);
			if (I != null && (!Number.isInteger(I) || I < 1)) throw new y(`connectionWindowSize must be a positive integer, greater than 0`);
			if (H != null && (typeof H != `number` || !Number.isInteger(H) || H < 0)) throw new y(`pingInterval must be a positive integer, greater or equal to 0`);
			if (super({
				webSocket: re,
				eventSource: ie
			}), typeof x != `function`) x = S({
				..._,
				maxCachedSessions: b,
				allowH2: N,
				useH2c: P,
				socketPath: h,
				timeout: a,
				...typeof k == `boolean` ? {
					autoSelectFamily: k,
					autoSelectFamilyAttemptTimeout: A
				} : void 0,
				...x
			});
			else {
				let e = x;
				x = (t, n) => e({
					...t,
					...h == null ? null : { socketPath: h },
					...N == null ? null : { allowH2: N }
				}, n);
			}
			this[C] = f.parseOrigin(e), this[Y] = x, this[ee] = g ?? 1, this[W] = t, this[R] = u ?? 4e3, this[G] = p ?? 6e5, this[K] = m ?? 2e3, this[U] = this[R], this[w] = null, this[oe] = E ?? null, this[O] = 0, this[L] = 0, this[z] = `host: ${this[C].hostname}${this[C].port ? `:${this[C].port}` : ``}\r
`, this[q] = s ?? 3e5, this[te] = n ?? 3e5, this[J] = v ?? !0, this[ne] = T, this[rt] = null, this[se] = D > -1 ? D : -1, this[Q] = null, this[ce] = j ?? 100, this[le] = F ?? 262144, this[ue] = I ?? 524288, this[et] = H ?? 6e4, this[M] = [], this[V] = 0, this[B] = 0, this[de] = (e) => ut(this, e), this[Z] = (e) => ot(this, e);
		}
		get pipelining() {
			return this[ee];
		}
		set pipelining(e) {
			this[ee] = e, this[de](!0);
		}
		get stats() {
			return new p(this);
		}
		get [A]() {
			return this[M].length - this[B];
		}
		get [k]() {
			return this[B] - this[V];
		}
		get [j]() {
			return this[M].length - this[V];
		}
		get [F]() {
			return !!this[Q] && !this[I] && !this[Q].destroyed;
		}
		get [E]() {
			return !!(this[Q]?.busy(null) || this[j] >= (at(this) || 1) || this[A] > 0);
		}
		[D](e) {
			st(this), this.once(`connect`, e);
		}
		[X](e, t) {
			let n = new _(this[C].origin, e, t);
			return this[M].push(n), this[O] || (f.bodyLength(n.body) == null && f.isIterable(n.body) ? (this[O] = 1, queueMicrotask(() => ut(this))) : this[de](!0)), this[O] && this[L] !== 2 && this[E] && (this[L] = 2), this[L] < 2;
		}
		[ie]() {
			return new Promise((e) => {
				this[j] ? this[rt] = e : e(null);
			});
		}
		[ae](e) {
			return new Promise((t) => {
				let n = this[M].splice(this[B]);
				for (let t = 0; t < n.length; t++) {
					let r = n[t];
					r != null && f.errorRequest(this, r, e);
				}
				let r = () => {
					this[rt] && (this[rt](), this[rt] = null), t(null);
				};
				this[Q] ? (this[Q].destroy(e, r), this[Q] = null) : queueMicrotask(r), this[de]();
			});
		}
	};
})), I = /* @__PURE__ */ c$2(((e, t) => {
	var n = class {
		bottom = 0;
		top = 0;
		list = Array(2048).fill(void 0);
		next = null;
		isEmpty() {
			return this.top === this.bottom;
		}
		isFull() {
			return (this.top + 1 & 2047) === this.bottom;
		}
		push(e) {
			this.list[this.top] = e, this.top = this.top + 1 & 2047;
		}
		shift() {
			let e = this.list[this.bottom];
			return e === void 0 ? null : (this.list[this.bottom] = void 0, this.bottom = this.bottom + 1 & 2047, e);
		}
	};
	t.exports = class {
		constructor() {
			this.head = this.tail = new n();
		}
		isEmpty() {
			return this.head.isEmpty();
		}
		push(e) {
			this.head.isFull() && (this.head = this.head.next = new n()), this.head.push(e);
		}
		shift() {
			let e = this.tail, t = e.shift();
			return e.isEmpty() && e.next !== null && (this.tail = e.next, e.next = null), t;
		}
	};
})), L = /* @__PURE__ */ c$2(((e, t) => {
	let { PoolStats: n } = l(), i = h(), a = I(), { kConnected: o, kSize: s, kRunning: c, kPending: u, kQueued: d, kBusy: f, kFree: p, kUrl: m, kClose: g, kDestroy: _, kDispatch: v } = r(), y = Symbol(`clients`), b = Symbol(`needDrain`), x = Symbol(`queue`), S = Symbol(`closed resolve`), C = Symbol(`onDrain`), w = Symbol(`onConnect`), T = Symbol(`onDisconnect`), E = Symbol(`onConnectionError`), D = Symbol(`get dispatcher`), O = Symbol(`add client`), k = Symbol(`remove client`);
	t.exports = {
		PoolBase: class extends i {
			[x] = new a();
			[d] = 0;
			[y] = [];
			[b] = !1;
			[C](e, t, n) {
				let r = this[x], i = !1;
				for (; !i;) {
					let t = r.shift();
					if (!t) break;
					this[d]--, i = !e.dispatch(t.opts, t.handler);
				}
				if (e[b] = i, !i && this[b] && (this[b] = !1, this.emit(`drain`, t, [this, ...n])), this[S] && r.isEmpty()) {
					let e = [];
					for (let t = 0; t < this[y].length; t++) {
						let n = this[y][t];
						n.destroyed || e.push(n.close());
					}
					return Promise.all(e).then(this[S]);
				}
			}
			[w] = (e, t) => {
				this.emit(`connect`, e, [this, ...t]);
			};
			[T] = (e, t, n) => {
				this.emit(`disconnect`, e, [this, ...t], n);
			};
			[E] = (e, t, n) => {
				this.emit(`connectionError`, e, [this, ...t], n);
			};
			get [f]() {
				return this[b];
			}
			get [o]() {
				let e = 0;
				for (let { [o]: t } of this[y]) e += t;
				return e;
			}
			get [p]() {
				let e = 0;
				for (let { [o]: t, [b]: n } of this[y]) e += t && !n;
				return e;
			}
			get [u]() {
				let e = this[d];
				for (let { [u]: t } of this[y]) e += t;
				return e;
			}
			get [c]() {
				let e = 0;
				for (let { [c]: t } of this[y]) e += t;
				return e;
			}
			get [s]() {
				let e = this[d];
				for (let { [s]: t } of this[y]) e += t;
				return e;
			}
			get stats() {
				return new n(this);
			}
			[g]() {
				if (this[x].isEmpty()) {
					let e = [];
					for (let t = 0; t < this[y].length; t++) {
						let n = this[y][t];
						n.destroyed || e.push(n.close());
					}
					return Promise.all(e);
				}
				return new Promise((e) => {
					this[S] = e;
				});
			}
			[_](e) {
				for (;;) {
					let t = this[x].shift();
					if (!t) break;
					t.handler.onError(e);
				}
				let t = Array(this[y].length);
				for (let n = 0; n < this[y].length; n++) t[n] = this[y][n].destroy(e);
				return Promise.all(t);
			}
			[v](e, t) {
				let n = this[D]();
				return n ? n.dispatch(e, t) || (n[b] = !0, this[b] = !this[D]()) : (this[b] = !0, this[x].push({
					opts: e,
					handler: t
				}), this[d]++), !this[b];
			}
			[O](e) {
				return e.on(`drain`, this[C].bind(this, e)).on(`connect`, this[w]).on(`disconnect`, this[T]).on(`connectionError`, this[E]), this[y].push(e), this[b] && queueMicrotask(() => {
					this[b] && this[C](e, e[m], [e, this]);
				}), this;
			}
			[k](e) {
				e.close(() => {
					let t = this[y].indexOf(e);
					t !== -1 && this[y].splice(t, 1);
				}), this[b] = this[y].some((e) => !e[b] && e.closed !== !0 && e.destroyed !== !0);
			}
		},
		kClients: y,
		kNeedDrain: b,
		kAddClient: O,
		kRemoveClient: k,
		kGetDispatcher: D
	};
})), R = /* @__PURE__ */ c$2(((e, t) => {
	let { PoolBase: n, kClients: i, kNeedDrain: o, kAddClient: s, kGetDispatcher: l, kRemoveClient: u } = L(), d = F(), { InvalidArgumentError: f } = a(), p = c(), { kUrl: m } = r(), h = g(), _ = Symbol(`options`), v = Symbol(`connections`), y = Symbol(`factory`);
	function b(e, t) {
		return new d(e, t);
	}
	t.exports = class extends n {
		constructor(e, { connections: t, factory: n = b, connect: r, connectTimeout: a, tls: o, maxCachedSessions: s, socketPath: c, autoSelectFamily: l, autoSelectFamilyAttemptTimeout: u, allowH2: d, clientTtl: g, ...x } = {}) {
			if (t != null && (!Number.isFinite(t) || t < 0)) throw new f(`invalid connections`);
			if (typeof n != `function`) throw new f(`factory must be a function.`);
			if (r != null && typeof r != `function` && typeof r != `object`) throw new f(`connect must be a function or an object`);
			typeof r != `function` && (r = h({
				...o,
				maxCachedSessions: s,
				allowH2: d,
				socketPath: c,
				timeout: a,
				...typeof l == `boolean` ? {
					autoSelectFamily: l,
					autoSelectFamilyAttemptTimeout: u
				} : void 0,
				...r
			})), super(x), this[v] = t || null, this[m] = p.parseOrigin(e), this[_] = {
				...p.deepClone(x),
				connect: r,
				allowH2: d,
				clientTtl: g,
				socketPath: c
			}, this[_].interceptors = x.interceptors ? { ...x.interceptors } : void 0, this[y] = n, this.on(`connect`, (e, t) => {
				if (g != null && g > 0) for (let e of t) Object.assign(e, { ttl: Date.now() });
			}), this.on(`connectionError`, (e, t, n) => {
				for (let e of t) {
					let t = this[i].indexOf(e);
					t !== -1 && this[i].splice(t, 1);
				}
			});
		}
		[l]() {
			let e = this[_].clientTtl;
			for (let t of this[i]) if (e != null && e > 0 && t.ttl && Date.now() - t.ttl > e) this[u](t);
			else if (!t[o]) return t;
			if (!this[v] || this[i].length < this[v]) {
				let e = this[y](this[m], this[_]);
				return this[s](e), e;
			}
		}
	};
})), z = /* @__PURE__ */ c$2(((e, t) => {
	let { BalancedPoolMissingUpstreamError: n, InvalidArgumentError: i } = a(), { PoolBase: o, kClients: s, kNeedDrain: l, kAddClient: u, kRemoveClient: d, kGetDispatcher: f } = L(), p = R(), { kUrl: m } = r(), h = c(), g = Symbol(`factory`), _ = Symbol(`options`), v = Symbol(`kGreatestCommonDivisor`), y = Symbol(`kCurrentWeight`), b = Symbol(`kIndex`), x = Symbol(`kWeight`), S = Symbol(`kMaxWeightPerServer`), C = Symbol(`kErrorPenalty`);
	function w(e, t) {
		if (e === 0) return t;
		for (; t !== 0;) {
			let n = t;
			t = e % t, e = n;
		}
		return e;
	}
	function T(e, t) {
		return new p(e, t);
	}
	t.exports = class extends o {
		constructor(e = [], { factory: t = T, connect: n, tls: r, ...a } = {}) {
			if (typeof t != `function`) throw new i(`factory must be a function.`);
			super(a), n && typeof n != `function` && (n = { ...n }), r && typeof r != `function` && (r = { ...r }), this[_] = {
				...h.deepClone(a),
				connect: n,
				tls: r
			}, this[_].interceptors = a.interceptors ? { ...a.interceptors } : void 0, this[b] = -1, this[y] = 0, this[S] = this[_].maxWeightPerServer || 100, this[C] = this[_].errorPenalty || 15, Array.isArray(e) || (e = [e]), this[g] = t;
			for (let t of e) this.addUpstream(t);
			this._updateBalancedPoolStats();
		}
		addUpstream(e) {
			let t = h.parseOrigin(e).origin;
			if (this[s].find((e) => e[m].origin === t && e.closed !== !0 && e.destroyed !== !0)) return this;
			let n = this[g](t, this[_]);
			this[u](n), n.on(`connect`, () => {
				n[x] = Math.min(this[S], n[x] + this[C]);
			}), n.on(`connectionError`, () => {
				n[x] = Math.max(1, n[x] - this[C]), this._updateBalancedPoolStats();
			}), n.on(`disconnect`, (...e) => {
				let t = e[2];
				t && t.code === `UND_ERR_SOCKET` && (n[x] = Math.max(1, n[x] - this[C]), this._updateBalancedPoolStats());
			});
			for (let e of this[s]) e[x] = this[S];
			return this._updateBalancedPoolStats(), this;
		}
		_updateBalancedPoolStats() {
			let e = 0;
			for (let t = 0; t < this[s].length; t++) e = w(this[s][t][x], e);
			this[v] = e;
		}
		removeUpstream(e) {
			let t = h.parseOrigin(e).origin, n = this[s].find((e) => e[m].origin === t && e.closed !== !0 && e.destroyed !== !0);
			return n && this[d](n), this;
		}
		getUpstream(e) {
			let t = h.parseOrigin(e).origin;
			return this[s].find((e) => e[m].origin === t && e.closed !== !0 && e.destroyed !== !0);
		}
		get upstreams() {
			return this[s].filter((e) => e.closed !== !0 && e.destroyed !== !0).map((e) => e[m].origin);
		}
		[f]() {
			if (this[s].length === 0) throw new n();
			if (!this[s].find((e) => !e[l] && e.closed !== !0 && e.destroyed !== !0) || this[s].map((e) => e[l]).reduce((e, t) => e && t, !0)) return;
			let e = 0, t = this[s].findIndex((e) => !e[l]);
			for (; e++ < this[s].length;) {
				this[b] = (this[b] + 1) % this[s].length;
				let e = this[s][this[b]];
				if (e[x] > this[s][t][x] && !e[l] && (t = this[b]), this[b] === 0 && (this[y] = this[y] - this[v], this[y] <= 0 && (this[y] = this[S])), e[x] >= this[y] && !e[l]) return e;
			}
			return this[y] = this[s][t][x], this[b] = t, this[s][t];
		}
	};
})), B = /* @__PURE__ */ c$2(((e, t) => {
	let { PoolBase: n, kClients: i, kNeedDrain: o, kAddClient: s, kGetDispatcher: l, kRemoveClient: u } = L(), d = F(), { InvalidArgumentError: f } = a(), p = c(), { kUrl: m } = r(), h = g(), _ = Symbol(`options`), v = Symbol(`connections`), y = Symbol(`factory`), b = Symbol(`index`);
	function x(e, t) {
		return new d(e, t);
	}
	t.exports = class extends n {
		constructor(e, { connections: t, factory: n = x, connect: r, connectTimeout: a, tls: o, maxCachedSessions: s, socketPath: c, autoSelectFamily: l, autoSelectFamilyAttemptTimeout: u, allowH2: d, clientTtl: g, ...S } = {}) {
			if (t != null && (!Number.isFinite(t) || t < 0)) throw new f(`invalid connections`);
			if (typeof n != `function`) throw new f(`factory must be a function.`);
			if (r != null && typeof r != `function` && typeof r != `object`) throw new f(`connect must be a function or an object`);
			typeof r != `function` && (r = h({
				...o,
				maxCachedSessions: s,
				allowH2: d,
				socketPath: c,
				timeout: a,
				...typeof l == `boolean` ? {
					autoSelectFamily: l,
					autoSelectFamilyAttemptTimeout: u
				} : void 0,
				...r
			})), super(), this[v] = t || null, this[m] = p.parseOrigin(e), this[_] = {
				...p.deepClone(S),
				connect: r,
				allowH2: d,
				clientTtl: g,
				socketPath: c
			}, this[_].interceptors = S.interceptors ? { ...S.interceptors } : void 0, this[y] = n, this[b] = -1, this.on(`connect`, (e, t) => {
				if (g != null && g > 0) for (let e of t) Object.assign(e, { ttl: Date.now() });
			}), this.on(`connectionError`, (e, t, n) => {
				for (let e of t) {
					let t = this[i].indexOf(e);
					t !== -1 && this[i].splice(t, 1);
				}
			});
		}
		[l]() {
			let e = this[_].clientTtl, t = this[i].length;
			if (t === 0) {
				let e = this[y](this[m], this[_]);
				return this[s](e), e;
			}
			let n = 0;
			for (; n < t;) {
				this[b] = (this[b] + 1) % t;
				let r = this[i][this[b]];
				if (e != null && e > 0 && r.ttl && Date.now() - r.ttl > e) this[u](r), n++;
				else {
					if (!r[o]) return r;
					n++;
				}
			}
			if (!this[v] || t < this[v]) {
				let e = this[y](this[m], this[_]);
				return this[s](e), e;
			}
		}
	};
})), V = /* @__PURE__ */ c$2(((e, t) => {
	let { InvalidArgumentError: n, MaxOriginsReachedError: i } = a(), { kClients: o, kRunning: s, kClose: l, kDestroy: u, kDispatch: d, kUrl: f } = r(), p = h(), m = R(), g = F(), _ = c(), v = Symbol(`onConnect`), y = Symbol(`onDisconnect`), b = Symbol(`onConnectionError`), x = Symbol(`onDrain`), S = Symbol(`factory`), C = Symbol(`options`), w = Symbol(`origins`);
	function T(e, t) {
		return t && t.connections === 1 ? new g(e, t) : new m(e, t);
	}
	t.exports = class extends p {
		constructor({ factory: e = T, maxOrigins: t = 1 / 0, connect: r, tls: i, ...a } = {}) {
			if (typeof e != `function`) throw new n(`factory must be a function.`);
			if (r != null && typeof r != `function` && typeof r != `object`) throw new n(`connect must be a function or an object`);
			if (typeof t != `number` || Number.isNaN(t) || t <= 0) throw new n(`maxOrigins must be a number greater than 0`);
			super(a), r && typeof r != `function` && (r = { ...r }), i && typeof i != `function` && (i = { ...i }), this[C] = {
				..._.deepClone(a),
				maxOrigins: t,
				connect: r,
				tls: i
			}, this[S] = e, this[o] = /* @__PURE__ */ new Map(), this[w] = /* @__PURE__ */ new Set(), this[x] = (e, t) => {
				this.emit(`drain`, e, [this, ...t]);
			}, this[v] = (e, t) => {
				this.emit(`connect`, e, [this, ...t]);
			}, this[y] = (e, t, n) => {
				this.emit(`disconnect`, e, [this, ...t], n);
			}, this[b] = (e, t, n) => {
				this.emit(`connectionError`, e, [this, ...t], n);
			};
		}
		get [s]() {
			let e = 0;
			for (let { dispatcher: t } of this[o].values()) e += t[s];
			return e;
		}
		[d](e, t) {
			let r;
			if (e.origin && (typeof e.origin == `string` || e.origin instanceof URL)) r = String(e.origin);
			else throw new n(`opts.origin must be a non-empty string or URL.`);
			if (this[w].size >= this[C].maxOrigins && !this[w].has(r)) throw new i();
			let a = this[o].get(r), s = a && a.dispatcher;
			if (!s) {
				let t = (e) => {
					let t = this[o].get(r);
					t && (e && --t.count, t.count <= 0 && (this[o].delete(r), t.dispatcher.destroyed || t.dispatcher.close()), this[w].delete(r));
				};
				s = this[S](e.origin, this[C]).on(`drain`, this[x]).on(`connect`, (e, t) => {
					let n = this[o].get(r);
					n && (n.count += 1), this[v](e, t);
				}).on(`disconnect`, (e, n, r) => {
					t(!0), this[y](e, n, r);
				}).on(`connectionError`, (e, n, r) => {
					t(!1), this[b](e, n, r);
				}), this[o].set(r, {
					count: 0,
					dispatcher: s
				}), this[w].add(r);
			}
			return s.dispatch(e, t);
		}
		[l]() {
			let e = [];
			for (let { dispatcher: t } of this[o].values()) e.push(t.close());
			return this[o].clear(), Promise.all(e);
		}
		[u](e) {
			let t = [];
			for (let { dispatcher: n } of this[o].values()) t.push(n.destroy(e));
			return this[o].clear(), Promise.all(t);
		}
		get stats() {
			let e = {};
			for (let { dispatcher: t } of this[o].values()) t.stats && (e[t[f].origin] = t.stats);
			return e;
		}
	};
})), H = /* @__PURE__ */ c$2(((e, t) => {
	let { Buffer: r } = (/* @__PURE__ */ n())(`node:buffer`), i = (/* @__PURE__ */ n())(`node:net`), { InvalidArgumentError: o } = a();
	function s(e) {
		let t = r.alloc(16), n = e;
		if (e.includes(`.`)) {
			let t = e.lastIndexOf(`:`), r = e.slice(t + 1);
			if (i.isIPv4(r)) {
				let i = r.split(`.`).map(Number), a = (i[0] << 8 | i[1]).toString(16), o = (i[2] << 8 | i[3]).toString(16);
				n = `${e.slice(0, t)}:${a}:${o}`;
			}
		}
		let a = n.indexOf(`::`);
		if (a !== -1) {
			let e = n.slice(0, a), r = n.slice(a + 2), i = e === `` ? [] : e.split(`:`), o = r === `` ? [] : r.split(`:`), s = 0;
			for (let e of i) t.writeUInt16BE(parseInt(e, 16), s), s += 2;
			s = 16 - o.length * 2;
			for (let e of o) t.writeUInt16BE(parseInt(e, 16), s), s += 2;
		} else {
			let e = n.split(`:`);
			for (let n = 0; n < e.length; n++) t.writeUInt16BE(parseInt(e[n], 16), n * 2);
		}
		return t;
	}
	t.exports = {
		parseAddress: function(e) {
			if (i.isIPv4(e)) {
				let t = e.split(`.`).map(Number);
				return {
					type: 1,
					buffer: r.from(t)
				};
			}
			if (i.isIPv6(e)) return {
				type: 4,
				buffer: s(e)
			};
			let t = r.from(e, `utf8`);
			if (t.length > 255) throw new o(`Domain name too long (max 255 bytes)`);
			return {
				type: 3,
				buffer: r.concat([r.from([t.length]), t])
			};
		},
		parseIPv6: s,
		buildAddressBuffer: function(e, t, n) {
			let i = r.allocUnsafe(2);
			return i.writeUInt16BE(n, 0), r.concat([
				r.from([e]),
				t,
				i
			]);
		},
		parseResponseAddress: function(e, t = 0) {
			if (e.length < t + 1) throw new o(`Buffer too small to contain address type`);
			let n = e[t], r, i = t + 1;
			switch (n) {
				case 1:
					if (e.length < i + 6) throw new o(`Buffer too small for IPv4 address`);
					r = Array.from(e.subarray(i, i + 4)).join(`.`), i += 4;
					break;
				case 3: {
					if (e.length < i + 1) throw new o(`Buffer too small for domain length`);
					let t = e[i];
					if (i += 1, e.length < i + t + 2) throw new o(`Buffer too small for domain address`);
					r = e.subarray(i, i + t).toString(`utf8`), i += t;
					break;
				}
				case 4: {
					if (e.length < i + 18) throw new o(`Buffer too small for IPv6 address`);
					let t = [];
					for (let n = 0; n < 8; n++) {
						let r = e.readUInt16BE(i + n * 2);
						t.push(r.toString(16));
					}
					r = t.join(`:`), i += 16;
					break;
				}
				default: throw new o(`Invalid address type: ${n}`);
			}
			if (e.length < i + 2) throw new o(`Buffer too small for port`);
			let a = e.readUInt16BE(i);
			return i += 2, {
				address: r,
				port: a,
				bytesRead: i - t
			};
		},
		createReplyError: function(e) {
			let t = {
				1: `General SOCKS server failure`,
				2: `Connection not allowed by ruleset`,
				3: `Network unreachable`,
				4: `Host unreachable`,
				5: `Connection refused`,
				6: `TTL expired`,
				7: `Command not supported`,
				8: `Address type not supported`
			}[e] || `Unknown SOCKS5 error code: ${e}`, n = Error(t);
			return n.code = `SOCKS5_${e}`, n;
		}
	};
})), ee = /* @__PURE__ */ c$2(((e, t) => {
	let { EventEmitter: r } = (/* @__PURE__ */ n())(`node:events`), { Buffer: i } = (/* @__PURE__ */ n())(`node:buffer`), { InvalidArgumentError: o, Socks5ProxyError: s } = a(), { debuglog: c } = (/* @__PURE__ */ n())(`node:util`), { parseAddress: l } = H(), u = c(`undici:socks5`), d = i.alloc(0), f = {
		NO_AUTH: 0,
		GSSAPI: 1,
		USERNAME_PASSWORD: 2,
		NO_ACCEPTABLE: 255
	}, p = {
		CONNECT: 1,
		BIND: 2,
		UDP_ASSOCIATE: 3
	}, m = {
		IPV4: 1,
		DOMAIN: 3,
		IPV6: 4
	}, h = {
		SUCCEEDED: 0,
		GENERAL_FAILURE: 1,
		CONNECTION_NOT_ALLOWED: 2,
		NETWORK_UNREACHABLE: 3,
		HOST_UNREACHABLE: 4,
		CONNECTION_REFUSED: 5,
		TTL_EXPIRED: 6,
		COMMAND_NOT_SUPPORTED: 7,
		ADDRESS_TYPE_NOT_SUPPORTED: 8
	}, g = {
		INITIAL: `initial`,
		HANDSHAKING: `handshaking`,
		AUTHENTICATING: `authenticating`,
		AUTHENTICATED: `authenticated`,
		CONNECTING: `connecting`,
		CONNECTED: `connected`,
		ERROR: `error`,
		CLOSED: `closed`
	};
	t.exports = {
		Socks5Client: class extends r {
			constructor(e, t = {}) {
				if (super(), !e) throw new o(`socket is required`);
				this.socket = e, this.options = t, this.state = g.INITIAL, this.buffer = d, this.onSocketData = this.onData.bind(this), this.onSocketError = this.onError.bind(this), this.onSocketClose = this.onClose.bind(this), this.authMethods = [], t.username && t.password && this.authMethods.push(f.USERNAME_PASSWORD), this.authMethods.push(f.NO_AUTH), this.socket.on(`data`, this.onSocketData), this.socket.on(`error`, this.onSocketError), this.socket.on(`close`, this.onSocketClose);
			}
			onData(e) {
				u(`received data`, e.length, `bytes in state`, this.state), this.buffer = i.concat([this.buffer, e]);
				try {
					switch (this.state) {
						case g.HANDSHAKING:
							this.handleHandshakeResponse();
							break;
						case g.AUTHENTICATING:
							this.handleAuthResponse();
							break;
						case g.CONNECTING: this.handleConnectResponse();
					}
				} catch (e) {
					this.onError(e);
				}
			}
			onError(e) {
				u(`socket error`, e), this.state = g.ERROR, this.emit(`error`, e), this.destroy();
			}
			onClose() {
				u(`socket closed`), this.state = g.CLOSED, this.emit(`close`);
			}
			destroy() {
				this.socket && !this.socket.destroyed && this.socket.destroy();
			}
			markAuthenticated() {
				this.state = g.AUTHENTICATED, this.emit(`authenticated`);
			}
			handshake() {
				if (this.state !== g.INITIAL) throw new o(`Handshake already started`);
				u(`starting handshake with`, this.authMethods.length, `auth methods`), this.state = g.HANDSHAKING;
				let e = i.alloc(2 + this.authMethods.length);
				e[0] = 5, e[1] = this.authMethods.length, this.authMethods.forEach((t, n) => {
					e[2 + n] = t;
				}), this.socket.write(e);
			}
			handleHandshakeResponse() {
				if (this.buffer.length < 2) return;
				let e = this.buffer[0], t = this.buffer[1];
				if (e !== 5) throw new s(`Invalid SOCKS version: ${e}`, `UND_ERR_SOCKS5_VERSION`);
				if (t === f.NO_ACCEPTABLE) throw new s(`No acceptable authentication method`, `UND_ERR_SOCKS5_AUTH_REJECTED`);
				if (this.buffer = this.buffer.subarray(2), u(`server selected auth method`, t), t === f.NO_AUTH) this.markAuthenticated();
				else if (t === f.USERNAME_PASSWORD) this.state = g.AUTHENTICATING, this.sendAuthRequest();
				else throw new s(`Unsupported authentication method: ${t}`, `UND_ERR_SOCKS5_AUTH_METHOD`);
			}
			sendAuthRequest() {
				let { username: e, password: t } = this.options;
				if (!e || !t) throw new o(`Username and password required for authentication`);
				u(`sending username/password auth`);
				let n = i.from(e), r = i.from(t);
				if (n.length > 255 || r.length > 255) throw new o(`Username or password too long`);
				let a = i.alloc(3 + n.length + r.length);
				a[0] = 1, a[1] = n.length, n.copy(a, 2), a[2 + n.length] = r.length, r.copy(a, 3 + n.length), this.socket.write(a);
			}
			handleAuthResponse() {
				if (this.buffer.length < 2) return;
				let e = this.buffer[0], t = this.buffer[1];
				if (e !== 1) throw new s(`Invalid auth sub-negotiation version: ${e}`, `UND_ERR_SOCKS5_AUTH_VERSION`);
				if (t !== 0) throw new s(`Authentication failed`, `UND_ERR_SOCKS5_AUTH_FAILED`);
				this.buffer = this.buffer.subarray(2), u(`authentication successful`), this.markAuthenticated();
			}
			connect(e, t) {
				if (this.state === g.CONNECTING || this.state === g.CONNECTED) throw new o(`Connection already in progress`);
				if (this.state !== g.AUTHENTICATED) throw new o(`Client must be authenticated before CONNECT`);
				u(`connecting to`, e, t), this.state = g.CONNECTING;
				let n = this.buildConnectRequest(p.CONNECT, e, t);
				this.socket.write(n);
			}
			buildConnectRequest(e, t, n) {
				let { type: r, buffer: a } = l(t), o = i.alloc(4 + a.length + 2);
				return o[0] = 5, o[1] = e, o[2] = 0, o[3] = r, a.copy(o, 4), o.writeUInt16BE(n, 4 + a.length), o;
			}
			handleConnectResponse() {
				if (this.buffer.length < 4) return;
				let e = this.buffer[0], t = this.buffer[1], n = this.buffer[3];
				if (e !== 5) throw new s(`Invalid SOCKS version in reply: ${e}`, `UND_ERR_SOCKS5_REPLY_VERSION`);
				let r = 4;
				if (n === m.IPV4) r += 6;
				else if (n === m.DOMAIN) {
					if (this.buffer.length < 5) return;
					r += 1 + this.buffer[4] + 2;
				} else if (n === m.IPV6) r += 18;
				else throw new s(`Invalid address type in reply: ${n}`, `UND_ERR_SOCKS5_ADDR_TYPE`);
				if (this.buffer.length < r) return;
				if (t !== h.SUCCEEDED) {
					let e = this.getReplyErrorMessage(t);
					throw new s(`SOCKS5 connection failed: ${e}`, `UND_ERR_SOCKS5_REPLY_${t}`);
				}
				let i, a = 4;
				if (n === m.IPV4) i = Array.from(this.buffer.subarray(a, a + 4)).join(`.`), a += 4;
				else if (n === m.DOMAIN) {
					let e = this.buffer[a];
					a += 1, i = this.buffer.subarray(a, a + e).toString(), a += e;
				} else if (n === m.IPV6) {
					let e = [];
					for (let t = 0; t < 8; t++) {
						let n = this.buffer.readUInt16BE(a + t * 2);
						e.push(n.toString(16));
					}
					i = e.join(`:`), a += 16;
				}
				let o = this.buffer.readUInt16BE(a);
				this.buffer = d, this.state = g.CONNECTED, this.socket.removeListener(`data`, this.onSocketData), u(`connected, bound address:`, i, `port:`, o), this.emit(`connected`, {
					address: i,
					port: o
				});
			}
			getReplyErrorMessage(e) {
				switch (e) {
					case h.GENERAL_FAILURE: return `General SOCKS server failure`;
					case h.CONNECTION_NOT_ALLOWED: return `Connection not allowed by ruleset`;
					case h.NETWORK_UNREACHABLE: return `Network unreachable`;
					case h.HOST_UNREACHABLE: return `Host unreachable`;
					case h.CONNECTION_REFUSED: return `Connection refused`;
					case h.TTL_EXPIRED: return `TTL expired`;
					case h.COMMAND_NOT_SUPPORTED: return `Command not supported`;
					case h.ADDRESS_TYPE_NOT_SUPPORTED: return `Address type not supported`;
					default: return `Unknown error code: ${e}`;
				}
			}
		},
		AUTH_METHODS: f,
		COMMANDS: p,
		ADDRESS_TYPES: m,
		REPLY_CODES: h,
		STATES: g
	};
})), U = /* @__PURE__ */ c$2(((e, t) => {
	let { URL: i } = (/* @__PURE__ */ n())(`node:url`), o, s = h(), { InvalidArgumentError: c } = a(), { Socks5Client: l, STATES: u } = ee(), { kDispatch: d, kClose: f, kDestroy: p } = r(), m = R(), _ = g(), { debuglog: v } = (/* @__PURE__ */ n())(`node:util`), y = v(`undici:socks5-proxy`), b = Symbol(`proxy url`), x = Symbol(`proxy headers`), S = Symbol(`proxy auth`), C = Symbol(`proxy protocol`), w = Symbol(`pools`), T = Symbol(`connector`), E = Symbol(`request tls settings`), D = !1;
	t.exports = class extends s {
		constructor(e, t = {}) {
			if (super(), D ||= (process.emitWarning(`SOCKS5 proxy support is experimental and subject to change`, `ExperimentalWarning`), !0), !e) throw new c(`Proxy URL is mandatory`);
			let n = typeof e == `string` ? new i(e) : e;
			if (n.protocol !== `socks5:` && n.protocol !== `socks:`) throw new c(`Proxy URL must use socks5:// or socks:// protocol`);
			this[b] = n, this[x] = t.headers || {}, this[C] = t.proxyTls ? `https:` : `http:`, this[E] = t.requestTls, this[S] = {
				username: t.username || (n.username ? decodeURIComponent(n.username) : null),
				password: t.password || (n.password ? decodeURIComponent(n.password) : null)
			}, this[T] = t.connect || _({
				...t.proxyTls,
				servername: t.proxyTls?.servername || n.hostname
			}), this[w] = /* @__PURE__ */ new Map();
		}
		async createSocks5Connection(e, t) {
			let n = this[b].hostname, r = parseInt(this[b].port) || 1080;
			y(`creating SOCKS5 connection to`, n, r);
			let i = await new Promise((e, t) => {
				this[T]({
					hostname: n,
					host: n,
					port: r,
					protocol: this[C]
				}, (n, r) => {
					n ? t(n) : e(r);
				});
			}), a = new l(i, this[S]);
			return a.on(`error`, (e) => {
				y(`SOCKS5 error:`, e), i.destroy();
			}), await a.handshake(), await new Promise((e, t) => {
				let n = setTimeout(() => {
					t(/* @__PURE__ */ Error(`SOCKS5 authentication timeout`));
				}, 5e3), r = () => {
					clearTimeout(n), a.removeListener(`error`, i), e();
				}, i = (e) => {
					clearTimeout(n), a.removeListener(`authenticated`, r), t(e);
				};
				a.state === u.AUTHENTICATED ? (clearTimeout(n), e()) : (a.once(`authenticated`, r), a.once(`error`, i));
			}), await a.connect(e, t), await new Promise((n, r) => {
				let i = setTimeout(() => {
					r(/* @__PURE__ */ Error(`SOCKS5 connection timeout`));
				}, 5e3), o = (r) => {
					y(`SOCKS5 tunnel established to`, e, t, `via`, r), clearTimeout(i), a.removeListener(`error`, s), n();
				}, s = (e) => {
					clearTimeout(i), a.removeListener(`connected`, o), r(e);
				};
				a.once(`connected`, o), a.once(`error`, s);
			}), i;
		}
		[d](e, t) {
			let { origin: r } = e;
			y(`dispatching request to`, r, `via SOCKS5`);
			try {
				let a = String(r), s = this[w].get(a);
				return (!s || s.destroyed || s.closed) && (s = new m(r, {
					pipelining: e.pipelining,
					connections: e.connections,
					connect: async (e, t) => {
						try {
							let e = new i(r), a = e.hostname, s = parseInt(e.port) || (e.protocol === `https:` ? 443 : 80);
							y(`establishing SOCKS5 connection to`, a, s);
							let c = await this.createSocks5Connection(a, s), l = c;
							e.protocol === `https:` && (o ||= (/* @__PURE__ */ n())(`node:tls`), y(`upgrading to TLS`), l = o.connect({
								...this[E],
								socket: c,
								servername: this[E]?.servername || a
							}), await new Promise((e, t) => {
								l.once(`secureConnect`, e), l.once(`error`, t);
							})), t(null, l);
						} catch (e) {
							y(`SOCKS5 connection error:`, e), t(e);
						}
					}
				}), this[w].set(a, s)), s[d](e, t);
			} catch (e) {
				if (y(`dispatch error:`, e), typeof t.onResponseError == `function`) return t.onResponseError(null, e), !1;
				if (typeof t.onError == `function`) return t.onError(e), !1;
				throw e;
			}
		}
		async [f]() {
			let e = [];
			for (let t of this[w].values()) e.push(t.close());
			this[w].clear(), await Promise.all(e);
		}
		async [p](e) {
			let t = [];
			for (let n of this[w].values()) t.push(n.destroy(e));
			this[w].clear(), await Promise.all(t);
		}
	};
})), W$1 = /* @__PURE__ */ c$2(((e, t) => {
	let { kProxy: n, kClose: i, kDestroy: o, kDispatch: s } = r(), c = V(), l = R(), d = h(), { InvalidArgumentError: f, RequestAbortedError: p, SecureProxyConnectionError: m, ProxyConnectionError: _ } = a(), v = g(), y = F(), { channels: b } = u(), x = U(), S = Symbol(`proxy agent`), C = Symbol(`proxy client`), w = Symbol(`proxy headers`), T = Symbol(`request tls settings`), E = Symbol(`proxy tls settings`), D = Symbol(`connect endpoint function`), O = Symbol(`tunnel proxy`);
	function k(e, t) {
		return new l(e, t);
	}
	let A = () => {};
	function j(e, t) {
		return t.connections === 1 ? new y(e, t) : new l(e, t);
	}
	var M = class extends d {
		#e;
		constructor(e, { headers: t = {}, connect: n, factory: r }) {
			if (!e) throw new f(`Proxy URL is mandatory`);
			super(), this[w] = t, this.#e = r ? r(e, { connect: n }) : new y(e, { connect: n });
		}
		[s](e, t) {
			let n = t.onHeaders;
			t.onHeaders = function(e, r, i) {
				e === 407 ? typeof t.onError == `function` && t.onError(new f(`Proxy Authentication Required (407)`)) : n && n.call(this, e, r, i);
			};
			let { origin: r, path: i = `/`, headers: a = {} } = e;
			if (e.path = r + i, !(`host` in a) && !(`Host` in a)) {
				let { host: e } = new URL(r);
				a.host = e;
			}
			return e.headers = {
				...this[w],
				...a
			}, this.#e[s](e, t);
		}
		[i]() {
			return this.#e.close();
		}
		[o](e) {
			return this.#e.destroy(e);
		}
	};
	t.exports = class extends d {
		constructor(e) {
			if (!e || typeof e == `object` && !(e instanceof URL) && !e.uri) throw new f(`Proxy uri is mandatory`);
			let { clientFactory: t = k } = e;
			if (typeof t != `function`) throw new f(`Proxy opts.clientFactory must be a function.`);
			let { proxyTunnel: r = !0 } = e;
			super();
			let i = this.#e(e), { href: a, origin: o, port: s, protocol: l, username: u, password: d, hostname: h } = i;
			if (this[n] = {
				uri: a,
				protocol: l
			}, this[T] = e.requestTls, this[E] = e.proxyTls, this[w] = { ...e.headers }, this[O] = r, e.auth && e.token) throw new f(`opts.auth cannot be used in combination with opts.token`);
			e.auth ? this[w][`proxy-authorization`] = `Basic ${e.auth}` : e.token ? this[w][`proxy-authorization`] = e.token : u && d && (this[w][`proxy-authorization`] = `Basic ${Buffer.from(`${decodeURIComponent(u)}:${decodeURIComponent(d)}`).toString(`base64`)}`);
			let g = v({ ...e.proxyTls });
			this[D] = v({ ...e.requestTls });
			let y = e.factory || j, N = (t, r) => {
				let { protocol: i } = new URL(t);
				return this[n].protocol === `socks5:` || this[n].protocol === `socks:` ? new x(this[n].uri, {
					headers: this[w],
					connect: g,
					factory: y,
					username: e.username || u,
					password: e.password || d,
					proxyTls: e.proxyTls,
					requestTls: e.requestTls
				}) : !this[O] && i === `http:` && this[n].protocol === `http:` ? new M(this[n].uri, {
					headers: this[w],
					connect: g,
					factory: y
				}) : y(t, r);
			};
			l === `socks5:` || l === `socks:` ? this[C] = null : this[C] = t(i, { connect: g }), this[S] = new c({
				...e,
				factory: N,
				connect: async (e, t) => {
					if (!this[C]) {
						t(new f(`Cannot establish tunnel connection without a proxy client`));
						return;
					}
					let n = e.host;
					e.port || (n += `:${e.protocol === `https:` ? 443 : 80}`);
					try {
						let r = {
							origin: o,
							port: s,
							path: n,
							signal: e.signal,
							headers: {
								...this[w],
								host: e.host,
								...e.connections == null || e.connections > 0 ? { "proxy-connection": `keep-alive` } : {}
							},
							servername: this[E]?.servername || h
						}, { socket: i, statusCode: a } = await this[C].connect(r), c;
						if (a !== 200) {
							i.on(`error`, A).destroy(), t(new p(`Proxy response (${a}) !== 200 when HTTP Tunneling`));
							return;
						}
						if (b.proxyConnected.hasSubscribers && b.proxyConnected.publish({
							socket: i,
							connectParams: r
						}), e.protocol !== `https:`) {
							t(null, i);
							return;
						}
						c = this[T] ? this[T].servername : e.servername, this[D]({
							...e,
							servername: c,
							httpSocket: i
						}, t);
					} catch (e) {
						e.code === `ERR_TLS_CERT_ALTNAME_INVALID` ? t(new m(e)) : e.code === `UND_ERR_SOCKET` ? t(new _(e)) : t(e);
					}
				}
			});
		}
		dispatch(e, t) {
			let n = function(e) {
				if (Array.isArray(e)) {
					let t = {};
					for (let n = 0; n < e.length; n += 2) t[e[n]] = e[n + 1];
					return t;
				}
				return e;
			}(e.headers);
			if (function(e) {
				if (e && Object.keys(e).find((e) => e.toLowerCase() === `proxy-authorization`)) throw new f(`Proxy-Authorization should be sent in ProxyAgent constructor`);
			}(n), n && !(`host` in n) && !(`Host` in n)) {
				let { host: t } = new URL(e.origin);
				n.host = t;
			}
			return this[S].dispatch({
				...e,
				headers: n
			}, t);
		}
		#e(e) {
			return typeof e == `string` ? new URL(e) : e instanceof URL ? e : new URL(e.uri);
		}
		[i]() {
			let e = [this[S].close()];
			return this[C] && e.push(this[C].close()), Promise.all(e);
		}
		[o]() {
			let e = [this[S].destroy()];
			return this[C] && e.push(this[C].destroy()), Promise.all(e);
		}
	};
})), G$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = h(), { kClose: i, kDestroy: a, kClosed: o, kDestroyed: s, kDispatch: c, kNoProxyAgent: l, kHttpProxyAgent: u, kHttpsProxyAgent: d } = r(), f = W$1(), p = V(), m = {
		"http:": 80,
		"https:": 443
	};
	t.exports = class extends n {
		#e = null;
		#t = null;
		#n = null;
		constructor(e = {}) {
			super(), this.#n = e;
			let { httpProxy: t, httpsProxy: n, noProxy: r, ...i } = e, { connect: a, tls: o, requestTls: s } = i, c = typeof a == `function` ? void 0 : a, m = typeof o == `object` ? o : void 0;
			this[l] = new p(s && typeof a != `function` ? {
				...i,
				connect: {
					...s,
					...a
				}
			} : i);
			let h = c || m ? {
				...i,
				requestTls: {
					...m,
					...s,
					...c
				}
			} : i, g = t ?? process.env.http_proxy ?? process.env.HTTP_PROXY;
			g ? this[u] = new f({
				...h,
				uri: g
			}) : this[u] = this[l];
			let _ = n ?? process.env.https_proxy ?? process.env.HTTPS_PROXY;
			_ ? this[d] = new f({
				...h,
				uri: _
			}) : this[d] = this[u], this.#a();
		}
		[c](e, t) {
			let n = new URL(e.origin);
			return this.#r(n).dispatch(e, t);
		}
		[i]() {
			return Promise.all([
				this[l].close(),
				!this[u][o] && this[u].close(),
				!this[d][o] && this[d].close()
			]);
		}
		[a](e) {
			return Promise.all([
				this[l].destroy(e),
				!this[u][s] && this[u].destroy(e),
				!this[d][s] && this[d].destroy(e)
			]);
		}
		#r(e) {
			let { protocol: t, host: n, port: r } = e;
			return n = n.replace(/:\d*$/, ``).toLowerCase(), r = Number.parseInt(r, 10) || m[t] || 0, this.#i(n, r) ? t === `https:` ? this[d] : this[u] : this[l];
		}
		#i(e, t) {
			if (this.#o && this.#a(), this.#t.length === 0) return !0;
			if (this.#e === `*`) return !1;
			for (let n = 0; n < this.#t.length; n++) {
				let r = this.#t[n];
				if (!(r.port && r.port !== t) && (e === r.hostname || e.slice(-(r.hostname.length + 1)) === `.${r.hostname}`)) return !1;
			}
			return !0;
		}
		#a() {
			let e = this.#n.noProxy ?? this.#s, t = e.split(/[,\s]/), n = [];
			for (let e = 0; e < t.length; e++) {
				let r = t[e];
				if (!r) continue;
				let i = r.match(/^(.+):(\d+)$/);
				n.push({
					hostname: (i ? i[1] : r).replace(/^\*?\./, ``).toLowerCase(),
					port: i ? Number.parseInt(i[2], 10) : 0
				});
			}
			this.#e = e, this.#t = n;
		}
		get #o() {
			return this.#n.noProxy === void 0 && this.#e !== this.#s;
		}
		get #s() {
			return process.env.no_proxy ?? process.env.NO_PROXY ?? ``;
		}
	};
})), K$1 = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:assert`), { kRetryHandlerDefaultRetry: o } = r(), { RequestRetryError: s, RequestAbortedError: l } = a(), u = f(), { isDisturbed: d, parseRangeHeader: p, wrapRequestBody: m } = c();
	function h(e, t, n, r) {
		let i = e[`content-length`];
		if (i == null || !Number.isFinite(t.start) || !Number.isFinite(t.end)) return;
		let a = Number(i), o = t.end - t.start + 1;
		if (!Number.isFinite(a) || a !== o) throw new s(`Content-Length mismatch`, n, {
			headers: e,
			data: { count: r }
		});
	}
	var g = class {
		#e = !1;
		#t = null;
		set target(e) {
			this.#t = e, this.#e && e?.pause();
		}
		get target() {
			return this.#t;
		}
		pause() {
			this.#e = !0, this.#t?.pause();
		}
		resume() {
			this.#e = !1, this.#t?.resume();
		}
		abort(e) {
			this.#t?.abort(e);
		}
		get paused() {
			return this.#e || (this.#t?.paused ?? !1);
		}
		get aborted() {
			return this.#t?.aborted ?? !1;
		}
		get reason() {
			return this.#t?.reason ?? null;
		}
		get rawHeaders() {
			return this.#t?.rawHeaders ?? null;
		}
		set rawHeaders(e) {
			this.#t && (this.#t.rawHeaders = e);
		}
		get rawTrailers() {
			return this.#t?.rawTrailers ?? null;
		}
		set rawTrailers(e) {
			this.#t && (this.#t.rawTrailers = e);
		}
	};
	t.exports = class e {
		constructor(t, { dispatch: n, handler: r }) {
			let { retryOptions: i, ...a } = t, { retry: s, maxRetries: c, maxTimeout: l, minTimeout: d, timeoutFactor: f, methods: p, errorCodes: h, retryAfter: _, statusCodes: v, throwOnError: y } = i ?? {};
			this.error = null, this.dispatch = n, this.handler = u.wrap(r), this.opts = {
				...a,
				body: m(t.body)
			}, this.retryOpts = {
				throwOnError: y ?? !0,
				retry: s ?? e[o],
				retryAfter: _ ?? !0,
				maxTimeout: l ?? 3e4,
				minTimeout: d ?? 500,
				timeoutFactor: f ?? 2,
				maxRetries: c ?? 5,
				methods: p ?? [
					`GET`,
					`HEAD`,
					`OPTIONS`,
					`PUT`,
					`DELETE`,
					`TRACE`
				],
				statusCodes: v ?? [
					500,
					502,
					503,
					504,
					429
				],
				errorCodes: h ?? [
					`ECONNRESET`,
					`ECONNREFUSED`,
					`ENOTFOUND`,
					`ENETDOWN`,
					`ENETUNREACH`,
					`EHOSTDOWN`,
					`EHOSTUNREACH`,
					`EPIPE`,
					`UND_ERR_SOCKET`
				]
			}, this.retryCount = 0, this.retryCountCheckpoint = 0, this.headersSent = !1, this.start = 0, this.end = null, this.etag = null, this.controllerProxy = new g();
		}
		onResponseStartWithRetry(e, t, n, r, i) {
			this.retryOpts.throwOnError ? this.retryOpts.statusCodes.includes(t) === !1 ? this.headersSent ? this.handler.onResponseError?.(this.controllerProxy, i) : (this.headersSent = !0, this.checkpointResponseEnd(n), this.handler.onResponseStart?.(this.controllerProxy, t, n, r)) : this.error = i : d(this.opts.body) ? (this.headersSent = !0, this.checkpointResponseEnd(n), this.handler.onResponseStart?.(this.controllerProxy, t, n, r)) : (e.pause(), this.retryOpts.retry(i, {
				state: { counter: this.retryCount },
				opts: {
					retryOptions: this.retryOpts,
					...this.opts
				}
			}, function(a) {
				a ? this.headersSent ? this.handler.onResponseError?.(this.controllerProxy, a) : (this.headersSent = !0, this.checkpointResponseEnd(n), this.handler.onResponseStart?.(this.controllerProxy, t, n, r)) : this.error = i, e.resume();
			}.bind(this)));
		}
		checkpointResponseEnd(e) {
			if (this.end == null && this.opts.method !== `HEAD`) {
				let t = e[`content-length`];
				this.end = t == null ? null : Number(t) - 1, i(this.end == null || Number.isFinite(this.end), `invalid content-length`), this.resume = this.end != null;
			}
		}
		onRequestStart(e, t) {
			this.controllerProxy.target = e, this.headersSent || this.handler.onRequestStart?.(this.controllerProxy, t);
		}
		onRequestUpgrade(e, t, n, r) {
			this.handler.onRequestUpgrade?.(this.controllerProxy, t, n, r);
		}
		static [o](e, { state: t, opts: n }, r) {
			if (typeof e != `object` || !e) {
				r(e || new l());
				return;
			}
			let { statusCode: i, code: a, headers: o } = e, { method: s, retryOptions: c } = n, { maxRetries: u, minTimeout: d, maxTimeout: f, timeoutFactor: p, statusCodes: m, errorCodes: h, methods: g } = c, { counter: _ } = t;
			if (a && a !== `UND_ERR_REQ_RETRY` && !h.includes(a) || Array.isArray(g) && !g.includes(s) || i != null && Array.isArray(m) && !m.includes(i) || _ > u) {
				r(e);
				return;
			}
			let v = o?.[`retry-after`];
			v &&= (v = Number(v), Number.isNaN(v) ? function(e) {
				let t = new Date(e).getTime();
				return isNaN(t) ? 0 : t - Date.now();
			}(o[`retry-after`]) : v * 1e3);
			let y = Math.min(v > 0 ? v : d * p ** (_ - 1), f);
			setTimeout(() => r(null), y);
		}
		onResponseStart(e, t, n, r) {
			if (this.error = null, this.retryCount += 1, t >= 300) {
				let i = new s(`Request failed`, t, {
					headers: n,
					data: { count: this.retryCount }
				});
				this.onResponseStartWithRetry(e, t, n, r, i);
			} else if (this.headersSent) {
				if (t !== 206 && (this.start > 0 || t !== 200)) throw new s(`server does not support the range header and the payload was partially consumed`, t, {
					headers: n,
					data: { count: this.retryCount }
				});
				let e = p(n[`content-range`]);
				if (!e) throw new s(`Content-Range mismatch`, t, {
					headers: n,
					data: { count: this.retryCount }
				});
				if (this.etag != null && this.etag !== n.etag) throw new s(`ETag mismatch`, t, {
					headers: n,
					data: { count: this.retryCount }
				});
				h(n, e, t, this.retryCount);
				let { start: r, size: i, end: a = i ? i - 1 : null } = e;
				if (this.start !== r || this.end != null && this.end !== a) throw new s(`Content-Range mismatch`, t, {
					headers: n,
					data: { count: this.retryCount }
				});
			} else if (this.end == null) {
				if (t === 206) {
					let e = p(n[`content-range`]);
					if (e == null) {
						this.headersSent = !0, this.handler.onResponseStart?.(this.controllerProxy, t, n, r);
						return;
					}
					h(n, e, t, this.retryCount);
					let { start: a, size: o, end: s = o ? o - 1 : null } = e;
					i(a != null && Number.isFinite(a), `content-range mismatch`), i(s != null && Number.isFinite(s), `invalid content-length`), this.start = a, this.end = s;
				}
				if (this.end == null) {
					let e = n[`content-length`];
					this.end = e == null ? null : Number(e) - 1;
				}
				i(Number.isFinite(this.start)), i(this.end == null || Number.isFinite(this.end), `invalid content-length`), this.resume = !0, this.etag = n.etag == null ? null : n.etag, this.etag != null && this.etag[0] === `W` && this.etag[1] === `/` && (this.etag = null), this.headersSent = !0, this.handler.onResponseStart?.(this.controllerProxy, t, n, r);
			} else throw new s(`Request failed`, t, {
				headers: n,
				data: { count: this.retryCount }
			});
		}
		onResponseData(e, t) {
			this.error || (this.start += t.length, this.handler.onResponseData?.(this.controllerProxy, t));
		}
		onResponseEnd(e, t) {
			if (this.error && this.retryOpts.throwOnError) throw this.error;
			if (!this.error) return this.retryCount = 0, this.handler.onResponseEnd?.(this.controllerProxy, t);
			this.retry();
		}
		retry() {
			if (this.start !== 0) {
				let e = { range: `bytes=${this.start}-${this.end ?? ``}` };
				this.etag != null && (e[`if-match`] = this.etag), this.opts = {
					...this.opts,
					headers: {
						...this.opts.headers,
						...e
					}
				};
			}
			try {
				this.retryCountCheckpoint = this.retryCount, this.dispatch(this.opts, this);
			} catch (e) {
				this.handler.onResponseError?.(this.controllerProxy, e);
			}
		}
		onResponseError(e, t) {
			e?.aborted || d(this.opts.body) || this.headersSent && !this.resume ? this.handler.onResponseError?.(this.controllerProxy, t) : (this.retryCount - this.retryCountCheckpoint > 0 ? this.retryCount = this.retryCountCheckpoint + (this.retryCount - this.retryCountCheckpoint) : this.retryCount += 1, this.retryOpts.retry(t, {
				state: { counter: this.retryCount },
				opts: {
					retryOptions: this.retryOpts,
					...this.opts
				}
			}, function(e) {
				e ? this.handler?.onResponseError?.(this.controllerProxy, e) : this.retry();
			}.bind(this)));
		}
	};
})), te = /* @__PURE__ */ c$2(((e, t) => {
	let n = p(), r = K$1();
	t.exports = class extends n {
		#e = null;
		#t = null;
		constructor(e, t = {}) {
			super(t), this.#e = e, this.#t = t;
		}
		dispatch(e, t) {
			let n = new r({
				...e,
				retryOptions: this.#t
			}, {
				dispatch: this.#e.dispatch.bind(this.#e),
				handler: t
			});
			return this.#e.dispatch(e, n);
		}
		close() {
			return this.#e.close();
		}
		destroy() {
			return this.#e.destroy();
		}
	};
})), q$1 = /* @__PURE__ */ c$2(((e, t) => {
	let { InvalidArgumentError: n } = a(), r = F();
	t.exports = class extends r {
		constructor(e, t) {
			if (typeof e == `string` && (e = new URL(e)), e.protocol !== `http:`) throw new n(`h2c-client: Only h2c protocol is supported`);
			let { maxConcurrentStreams: r, pipelining: i, ...a } = t ?? {}, o = 100, s = 100;
			if (r != null && Number.isInteger(r) && r > 0 && (o = r), i != null && Number.isInteger(i) && i > 0 && (s = i), s > o) throw new n(`h2c-client: pipelining cannot be greater than maxConcurrentStreams`);
			super(e, {
				...a,
				maxConcurrentStreams: o,
				pipelining: s,
				allowH2: !0,
				useH2c: !0
			});
		}
	};
})), J$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { Readable: i } = (/* @__PURE__ */ n())(`node:stream`), { RequestAbortedError: o, NotSupportedError: s, InvalidArgumentError: l, AbortError: u } = a(), d = c(), { ReadableStreamFrom: f } = c(), p = Symbol(`kConsume`), m = Symbol(`kReading`), h = Symbol(`kBody`), g = Symbol(`kAbort`), _ = Symbol(`kContentType`), v = Symbol(`kContentLength`), y = Symbol(`kUsed`), b = Symbol(`kBytesRead`), x = () => {};
	function S(e, t) {
		return r(!e[p]), new Promise((n, r) => {
			var i = e, a;
			if (d.isDisturbed(i) || (a = i)[h]?.locked === !0 || a[p] !== null) {
				let t = e._readableState;
				t.destroyed && t.closeEmitted === !1 ? e.on(`error`, r).on(`close`, () => {
					r(/* @__PURE__ */ TypeError(`unusable`));
				}) : r(t.errored ?? /* @__PURE__ */ TypeError(`unusable`));
			} else queueMicrotask(() => {
				e[p] = {
					type: t,
					stream: e,
					resolve: n,
					reject: r,
					length: 0,
					body: []
				}, e.on(`error`, function(e) {
					D(this[p], e);
				}).on(`close`, function() {
					this[p].body !== null && D(this[p], new o());
				}), function(e) {
					if (e.body === null) return;
					let { _readableState: t } = e.stream;
					if (t.bufferIndex) {
						let n = t.bufferIndex, r = t.buffer.length;
						for (let i = n; i < r; i++) E(e, t.buffer[i]);
					} else for (let n of t.buffer) E(e, n);
					for (t.endEmitted ? T(this[p], this._readableState.encoding) : e.stream.on(`end`, function() {
						T(this[p], this._readableState.encoding);
					}), e.stream.resume(); e.stream.read() != null;);
				}(e[p]);
			});
		});
	}
	function C(e, t, n) {
		if (e.length === 0 || t === 0) return ``;
		let r = e.length === 1 ? e[0] : Buffer.concat(e, t), i = r.length, a = i > 2 && r[0] === 239 && r[1] === 187 && r[2] === 191 ? 3 : 0;
		return !n || n === `utf8` || n === `utf-8` ? r.utf8Slice(a, i) : r.subarray(a, i).toString(n);
	}
	function w(e, t) {
		if (e.length === 0 || t === 0) return /* @__PURE__ */ new Uint8Array();
		if (e.length === 1) return new Uint8Array(e[0]);
		let n = new Uint8Array(Buffer.allocUnsafeSlow(t).buffer), r = 0;
		for (let t = 0; t < e.length; ++t) {
			let i = e[t];
			n.set(i, r), r += i.length;
		}
		return n;
	}
	function T(e, t) {
		let { type: n, body: r, resolve: i, stream: a, length: o } = e;
		try {
			n === `text` ? i(C(r, o, t)) : n === `json` ? i(JSON.parse(C(r, o, t))) : n === `arrayBuffer` ? i(w(r, o).buffer) : n === `blob` ? i(new Blob(r, { type: a[_] })) : n === `bytes` && i(w(r, o)), D(e);
		} catch (e) {
			a.destroy(e);
		}
	}
	function E(e, t) {
		e.length += t.length, e.body.push(t);
	}
	function D(e, t) {
		e.body !== null && (t ? e.reject(t) : e.resolve(), e.type = null, e.stream = null, e.resolve = null, e.reject = null, e.length = 0, e.body = null);
	}
	t.exports = {
		Readable: class extends i {
			constructor({ resume: e, abort: t, contentType: n = ``, contentLength: r, highWaterMark: i = 65536 }) {
				super({
					autoDestroy: !0,
					read: e,
					highWaterMark: i
				}), this._readableState.dataEmitted = !1, this[g] = t, this[p] = null, this[b] = 0, this[h] = null, this[y] = !1, this[_] = n, this[v] = Number.isFinite(r) ? r : null, this[m] = !1;
			}
			_destroy(e, t) {
				!e && !this._readableState.endEmitted && (e = new o()), e && this[g](e), this[y] ? t(e) : setImmediate(t, e);
			}
			on(e, t) {
				return (e === `data` || e === `readable`) && (this[m] = !0, this[y] = !0), super.on(e, t);
			}
			addListener(e, t) {
				return this.on(e, t);
			}
			off(e, t) {
				let n = super.off(e, t);
				return (e === `data` || e === `readable`) && (this[m] = this.listenerCount(`data`) > 0 || this.listenerCount(`readable`) > 0), n;
			}
			removeListener(e, t) {
				return this.off(e, t);
			}
			push(e) {
				return e && (this[b] += e.length, this[p]) ? (E(this[p], e), !this[m] || super.push(e)) : super.push(e);
			}
			text() {
				return S(this, `text`);
			}
			json() {
				return S(this, `json`);
			}
			blob() {
				return S(this, `blob`);
			}
			bytes() {
				return S(this, `bytes`);
			}
			arrayBuffer() {
				return S(this, `arrayBuffer`);
			}
			async formData() {
				throw new s();
			}
			get bodyUsed() {
				return d.isDisturbed(this);
			}
			get body() {
				return this[h] || (this[h] = f(this), this[p] && (this[h].getReader(), r(this[h].locked))), this[h];
			}
			dump(e) {
				let t = e?.signal;
				if (t != null && (typeof t != `object` || !(`aborted` in t))) return Promise.reject(new l(`signal must be an AbortSignal`));
				let n = e?.limit && Number.isFinite(e.limit) ? e.limit : 131072;
				return t?.aborted ? Promise.reject(t.reason ?? new u()) : this._readableState.closeEmitted ? Promise.resolve(null) : new Promise((e, r) => {
					if ((this[v] && this[v] > n || this[b] > n) && this.destroy(new u()), t) {
						let n = () => {
							this.destroy(t.reason ?? new u());
						};
						t.addEventListener(`abort`, n), this.on(`close`, function() {
							t.removeEventListener(`abort`, n), t.aborted ? r(t.reason ?? new u()) : e(null);
						});
					} else this.on(`close`, e);
					this.on(`error`, x).on(`data`, () => {
						this[b] > n && this.destroy();
					}).resume();
				});
			}
			setEncoding(e) {
				return Buffer.isEncoding(e) && (this._readableState.encoding = e), this;
			}
		},
		chunksDecode: C
	};
})), Y$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { AsyncResource: i } = (/* @__PURE__ */ n())(`node:async_hooks`), { Readable: o } = J$1(), { InvalidArgumentError: s, RequestAbortedError: l } = a(), u = c();
	function d() {}
	var f = class extends i {
		constructor(e, t) {
			if (!e || typeof e != `object`) throw new s(`invalid opts`);
			let { signal: n, method: r, opaque: i, body: a, onInfo: o, responseHeaders: c, highWaterMark: f } = e;
			try {
				if (typeof t != `function`) throw new s(`invalid callback`);
				if (f != null && (!Number.isFinite(f) || f < 0)) throw new s(`invalid highWaterMark`);
				if (n && typeof n.on != `function` && typeof n.addEventListener != `function`) throw new s(`signal must be an EventEmitter or EventTarget`);
				if (r === `CONNECT`) throw new s(`invalid method`);
				if (o && typeof o != `function`) throw new s(`invalid onInfo callback`);
				super(`UNDICI_REQUEST`);
			} catch (e) {
				throw u.isStream(a) && u.destroy(a.on(`error`, d), e), e;
			}
			this.method = r, this.responseHeaders = c || null, this.opaque = i || null, this.callback = t, this.res = null, this.abort = null, this.body = a, this.trailers = {}, this.context = null, this.onInfo = o || null, this.highWaterMark = f, this.reason = null, this.removeAbortListener = null, n?.aborted ? this.reason = n.reason ?? new l() : n && (this.removeAbortListener = u.addAbortListener(n, () => {
				this.reason = n.reason ?? new l(), this.res ? u.destroy(this.res.on(`error`, d), this.reason) : this.abort && this.abort(this.reason);
			}));
		}
		onConnect(e, t) {
			this.reason ? e(this.reason) : (r(this.callback), this.abort = e, this.context = t);
		}
		onHeaders(e, t, n, r) {
			let { callback: i, opaque: a, abort: s, context: c, responseHeaders: l, highWaterMark: f } = this, p = l === `raw` ? u.parseRawHeaders(t) : u.parseHeaders(t);
			if (e < 200) {
				this.onInfo && this.onInfo({
					statusCode: e,
					headers: p
				});
				return;
			}
			let m = l === `raw` ? u.parseHeaders(t) : p, h = m[`content-type`], g = m[`content-length`], _ = new o({
				resume: n,
				abort: s,
				contentType: h,
				contentLength: this.method !== `HEAD` && g ? Number(g) : null,
				highWaterMark: f
			});
			if (this.removeAbortListener &&= (_.on(`close`, this.removeAbortListener), null), this.callback = null, this.res = _, i !== null) try {
				this.runInAsyncScope(i, null, null, {
					statusCode: e,
					statusText: r,
					headers: p,
					trailers: this.trailers,
					opaque: a,
					body: _,
					context: c
				});
			} catch (e) {
				this.res = null, u.destroy(_.on(`error`, d), e), queueMicrotask(() => {
					throw e;
				});
			}
		}
		onData(e) {
			return this.res.push(e);
		}
		onComplete(e) {
			u.parseHeaders(e, this.trailers), this.res.push(null);
		}
		onError(e) {
			let { res: t, callback: n, body: r, opaque: i } = this;
			n && (this.callback = null, queueMicrotask(() => {
				this.runInAsyncScope(n, null, e, { opaque: i });
			})), t && (this.res = null, queueMicrotask(() => {
				u.destroy(t.on(`error`, d), e);
			})), r && (this.body = null, u.isStream(r) && (r.on(`error`, d), u.destroy(r, e))), this.removeAbortListener &&= (this.removeAbortListener(), null);
		}
	};
	function p(e, t) {
		if (t === void 0) return new Promise((t, n) => {
			p.call(this, e, (e, r) => e ? n(e) : t(r));
		});
		try {
			let n = new f(e, t);
			this.dispatch(e, n);
		} catch (n) {
			if (typeof t != `function`) throw n;
			let r = e?.opaque;
			queueMicrotask(() => t(n, { opaque: r }));
		}
	}
	t.exports = p, t.exports.RequestHandler = f;
})), ne = /* @__PURE__ */ c$2(((e, t) => {
	let { addAbortListener: n } = c(), { RequestAbortedError: r } = a(), i = Symbol(`kListener`), o = Symbol(`kSignal`);
	function s(e) {
		e.abort ? e.abort(e[o]?.reason) : e.reason = e[o]?.reason ?? new r(), l(e);
	}
	function l(e) {
		e[o] && (`removeEventListener` in e[o] ? e[o].removeEventListener(`abort`, e[i]) : e[o].removeListener(`abort`, e[i]), e[o] = null, e[i] = null);
	}
	t.exports = {
		addSignal: function(e, t) {
			e.reason = null, e[o] = null, e[i] = null, t && (t.aborted ? s(e) : (e[o] = t, e[i] = () => {
				s(e);
			}, n(e[o], e[i])));
		},
		removeSignal: l
	};
})), re = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { finished: i } = (/* @__PURE__ */ n())(`node:stream`), { AsyncResource: o } = (/* @__PURE__ */ n())(`node:async_hooks`), { InvalidArgumentError: s, InvalidReturnValueError: l } = a(), u = c(), { addSignal: d, removeSignal: f } = ne();
	function p() {}
	var m = class extends o {
		constructor(e, t, n) {
			if (!e || typeof e != `object`) throw new s(`invalid opts`);
			let { signal: r, method: i, opaque: a, body: o, onInfo: c, responseHeaders: l } = e;
			try {
				if (typeof n != `function`) throw new s(`invalid callback`);
				if (typeof t != `function`) throw new s(`invalid factory`);
				if (r && typeof r.on != `function` && typeof r.addEventListener != `function`) throw new s(`signal must be an EventEmitter or EventTarget`);
				if (i === `CONNECT`) throw new s(`invalid method`);
				if (c && typeof c != `function`) throw new s(`invalid onInfo callback`);
				super(`UNDICI_STREAM`);
			} catch (e) {
				throw u.isStream(o) && u.destroy(o.on(`error`, p), e), e;
			}
			this.responseHeaders = l || null, this.opaque = a || null, this.factory = t, this.callback = n, this.res = null, this.abort = null, this.context = null, this.trailers = null, this.body = o, this.onInfo = c || null, this.responseStarted = !1, u.isStream(o) && o.on(`error`, (e) => {
				this.onError(e);
			}), d(this, r);
		}
		onConnect(e, t) {
			this.reason ? e(this.reason) : (r(this.callback), this.abort = e, this.context = t);
		}
		onHeaders(e, t, n, r) {
			let { factory: a, opaque: o, context: s, responseHeaders: c } = this, d = c === `raw` ? u.parseRawHeaders(t) : u.parseHeaders(t);
			if (e < 200) {
				this.onInfo && this.onInfo({
					statusCode: e,
					headers: d
				});
				return;
			}
			if (this.factory = null, a === null) return;
			let f = this.runInAsyncScope(a, null, {
				statusCode: e,
				headers: d,
				opaque: o,
				context: s
			});
			if (!f || typeof f.write != `function` || typeof f.end != `function` || typeof f.on != `function`) throw new l(`expected Writable`);
			return i(f, { readable: !1 }, (e) => {
				let { callback: t, res: n, opaque: r, trailers: i, abort: a } = this;
				this.res = null, (e || !n?.readable) && u.destroy(n, e), this.callback = null, t && this.runInAsyncScope(t, null, e || null, {
					opaque: r,
					trailers: i
				}), e && a();
			}), this.responseStarted = !0, f.on(`drain`, n), this.res = f, (f.writableNeedDrain === void 0 ? f._writableState?.needDrain : f.writableNeedDrain) !== !0;
		}
		onData(e) {
			let { res: t } = this;
			return !t || t.write(e);
		}
		onComplete(e) {
			let { res: t } = this;
			f(this), t && (this.trailers = u.parseHeaders(e), t.end());
		}
		onError(e) {
			let { res: t, callback: n, opaque: r, body: i } = this;
			f(this), this.factory = null, t ? (this.res = null, u.destroy(t, e)) : n && !this.responseStarted && (this.callback = null, queueMicrotask(() => {
				this.runInAsyncScope(n, null, e, { opaque: r });
			})), i && (this.body = null, u.destroy(i, e));
		}
	};
	function h(e, t, n) {
		if (n === void 0) return new Promise((n, r) => {
			h.call(this, e, t, (e, t) => e ? r(e) : n(t));
		});
		try {
			let r = new m(e, t, n);
			this.dispatch(e, r);
		} catch (t) {
			if (typeof n != `function`) throw t;
			let r = e?.opaque;
			queueMicrotask(() => n(t, { opaque: r }));
		}
	}
	t.exports = h;
})), ie = /* @__PURE__ */ c$2(((e, t) => {
	let { Readable: r, Duplex: i, PassThrough: o } = (/* @__PURE__ */ n())(`node:stream`), s = (/* @__PURE__ */ n())(`node:assert`), { AsyncResource: l } = (/* @__PURE__ */ n())(`node:async_hooks`), { InvalidArgumentError: u, InvalidReturnValueError: d, RequestAbortedError: f } = a(), p = c(), { addSignal: m, removeSignal: h } = ne();
	function g() {}
	let _ = Symbol(`resume`);
	var v = class extends r {
		constructor() {
			super({ autoDestroy: !0 }), this[_] = null;
		}
		_read() {
			let { [_]: e } = this;
			e && (this[_] = null, e());
		}
		_destroy(e, t) {
			this._read(), t(e);
		}
	}, y = class extends r {
		constructor(e) {
			super({ autoDestroy: !0 }), this[_] = e;
		}
		_read() {
			this[_]();
		}
		_destroy(e, t) {
			!e && !this._readableState.endEmitted && (e = new f()), t(e);
		}
	}, b = class extends l {
		constructor(e, t) {
			if (!e || typeof e != `object`) throw new u(`invalid opts`);
			if (typeof t != `function`) throw new u(`invalid handler`);
			let { signal: n, method: r, opaque: a, onInfo: o, responseHeaders: s } = e;
			if (n && typeof n.on != `function` && typeof n.addEventListener != `function`) throw new u(`signal must be an EventEmitter or EventTarget`);
			if (r === `CONNECT`) throw new u(`invalid method`);
			if (o && typeof o != `function`) throw new u(`invalid onInfo callback`);
			super(`UNDICI_PIPELINE`), this.opaque = a || null, this.responseHeaders = s || null, this.handler = t, this.abort = null, this.context = null, this.onInfo = o || null, this.req = new v().on(`error`, g), this.ret = new i({
				readableObjectMode: e.objectMode,
				autoDestroy: !0,
				read: () => {
					let { body: e } = this;
					e?.resume && e.resume();
				},
				write: (e, t, n) => {
					let { req: r } = this;
					r.push(e, t) || r._readableState.destroyed ? n() : r[_] = n;
				},
				destroy: (e, t) => {
					let { body: n, req: r, res: i, ret: a, abort: o } = this;
					!e && !a._readableState.endEmitted && (e = new f()), o && e && o(), p.destroy(n, e), p.destroy(r, e), p.destroy(i, e), h(this), t(e);
				}
			}).on(`prefinish`, () => {
				let { req: e } = this;
				e.push(null);
			}), this.res = null, m(this, n);
		}
		onConnect(e, t) {
			let { res: n } = this;
			this.reason ? e(this.reason) : (s(!n, `pipeline cannot be retried`), this.abort = e, this.context = t);
		}
		onHeaders(e, t, n) {
			let { opaque: r, handler: i, context: a } = this, o;
			if (e < 200) {
				if (this.onInfo) {
					let n = this.responseHeaders === `raw` ? p.parseRawHeaders(t) : p.parseHeaders(t);
					this.onInfo({
						statusCode: e,
						headers: n
					});
				}
			} else {
				this.res = new y(n);
				try {
					this.handler = null;
					let n = this.responseHeaders === `raw` ? p.parseRawHeaders(t) : p.parseHeaders(t);
					o = this.runInAsyncScope(i, null, {
						statusCode: e,
						headers: n,
						opaque: r,
						body: this.res,
						context: a
					});
				} catch (e) {
					throw this.res.on(`error`, g), e;
				}
				if (!o || typeof o.on != `function`) throw new d(`expected Readable`);
				o.on(`data`, (e) => {
					let { ret: t, body: n } = this;
					!t.push(e) && n.pause && n.pause();
				}).on(`error`, (e) => {
					let { ret: t } = this;
					p.destroy(t, e);
				}).on(`end`, () => {
					let { ret: e } = this;
					e.push(null);
				}).on(`close`, () => {
					let { ret: e } = this;
					e._readableState.ended || p.destroy(e, new f());
				}), this.body = o;
			}
		}
		onData(e) {
			let { res: t } = this;
			return t.push(e);
		}
		onComplete(e) {
			let { res: t } = this;
			t.push(null);
		}
		onError(e) {
			let { ret: t } = this;
			this.handler = null, p.destroy(t, e);
		}
	};
	t.exports = function(e, t) {
		try {
			let n = new b(e, t);
			return this.dispatch({
				...e,
				body: n.req
			}, n), n.ret;
		} catch (e) {
			return new o().destroy(e);
		}
	};
})), ae = /* @__PURE__ */ c$2(((e, t) => {
	let { InvalidArgumentError: i, SocketError: o } = a(), { AsyncResource: s } = (/* @__PURE__ */ n())(`node:async_hooks`), l = (/* @__PURE__ */ n())(`node:assert`), u = c(), { kHTTP2Stream: d } = r(), { addSignal: f, removeSignal: p } = ne();
	var m = class extends s {
		constructor(e, t) {
			if (!e || typeof e != `object`) throw new i(`invalid opts`);
			if (typeof t != `function`) throw new i(`invalid callback`);
			let { signal: n, opaque: r, responseHeaders: a } = e;
			if (n && typeof n.on != `function` && typeof n.addEventListener != `function`) throw new i(`signal must be an EventEmitter or EventTarget`);
			super(`UNDICI_UPGRADE`), this.responseHeaders = a || null, this.opaque = r || null, this.callback = t, this.abort = null, this.context = null, f(this, n);
		}
		onConnect(e, t) {
			this.reason ? e(this.reason) : (l(this.callback), this.abort = e, this.context = null);
		}
		onHeaders() {
			throw new o(`bad upgrade`, null);
		}
		onUpgrade(e, t, n) {
			l(n[d] === !0 ? e === 200 : e === 101);
			let { callback: r, opaque: i, context: a } = this;
			p(this), this.callback = null;
			let o = this.responseHeaders === `raw` ? u.parseRawHeaders(t) : u.parseHeaders(t);
			this.runInAsyncScope(r, null, null, {
				headers: o,
				socket: n,
				opaque: i,
				context: a
			});
		}
		onError(e) {
			let { callback: t, opaque: n } = this;
			p(this), t && (this.callback = null, queueMicrotask(() => {
				this.runInAsyncScope(t, null, e, { opaque: n });
			}));
		}
	};
	function h(e, t) {
		if (t === void 0) return new Promise((t, n) => {
			h.call(this, e, (e, r) => e ? n(e) : t(r));
		});
		try {
			let n = new m(e, t), r = {
				...e,
				method: e.method || `GET`,
				upgrade: e.protocol || `Websocket`
			};
			this.dispatch(r, n);
		} catch (n) {
			if (typeof t != `function`) throw n;
			let r = e?.opaque;
			queueMicrotask(() => t(n, { opaque: r }));
		}
	}
	t.exports = h;
})), X$1 = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { AsyncResource: i } = (/* @__PURE__ */ n())(`node:async_hooks`), { InvalidArgumentError: o, SocketError: s } = a(), l = c(), { addSignal: u, removeSignal: d } = ne();
	var f = class extends i {
		constructor(e, t) {
			if (!e || typeof e != `object`) throw new o(`invalid opts`);
			if (typeof t != `function`) throw new o(`invalid callback`);
			let { signal: n, opaque: r, responseHeaders: i } = e;
			if (n && typeof n.on != `function` && typeof n.addEventListener != `function`) throw new o(`signal must be an EventEmitter or EventTarget`);
			super(`UNDICI_CONNECT`), this.opaque = r || null, this.responseHeaders = i || null, this.callback = t, this.abort = null, u(this, n);
		}
		onConnect(e, t) {
			this.reason ? e(this.reason) : (r(this.callback), this.abort = e, this.context = t);
		}
		onHeaders() {
			throw new s(`bad connect`, null);
		}
		onUpgrade(e, t, n) {
			let { callback: r, opaque: i, context: a } = this;
			d(this), this.callback = null;
			let o = t;
			o != null && (o = this.responseHeaders === `raw` ? l.parseRawHeaders(t) : l.parseHeaders(t)), this.runInAsyncScope(r, null, null, {
				statusCode: e,
				headers: o,
				socket: n,
				opaque: i,
				context: a
			});
		}
		onError(e) {
			let { callback: t, opaque: n } = this;
			d(this), t && (this.callback = null, queueMicrotask(() => {
				this.runInAsyncScope(t, null, e, { opaque: n });
			}));
		}
	};
	function p(e, t) {
		if (t === void 0) return new Promise((t, n) => {
			p.call(this, e, (e, r) => e ? n(e) : t(r));
		});
		try {
			let n = new f(e, t), r = {
				...e,
				method: `CONNECT`
			};
			this.dispatch(r, n);
		} catch (n) {
			if (typeof t != `function`) throw n;
			let r = e?.opaque;
			queueMicrotask(() => t(n, { opaque: r }));
		}
	}
	t.exports = p;
})), oe = /* @__PURE__ */ c$2(((e, t) => {
	t.exports.request = Y$1(), t.exports.stream = re(), t.exports.pipeline = ie(), t.exports.upgrade = ae(), t.exports.connect = X$1();
})), se = /* @__PURE__ */ c$2(((e, t) => {
	let { UndiciError: n } = a(), r = Symbol.for(`undici.error.UND_MOCK_ERR_MOCK_NOT_MATCHED`);
	t.exports = { MockNotMatchedError: class extends n {
		constructor(e) {
			super(e), this.name = `MockNotMatchedError`, this.message = e || `The request does not match any registered mock dispatches`, this.code = `UND_MOCK_ERR_MOCK_NOT_MATCHED`;
		}
		static [Symbol.hasInstance](e) {
			return e && e[r] === !0;
		}
		get [r]() {
			return !0;
		}
	} };
})), Z$1 = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = {
		kAgent: Symbol(`agent`),
		kOptions: Symbol(`options`),
		kFactory: Symbol(`factory`),
		kDispatches: Symbol(`dispatches`),
		kDispatchKey: Symbol(`dispatch key`),
		kDefaultHeaders: Symbol(`default headers`),
		kDefaultTrailers: Symbol(`default trailers`),
		kContentLength: Symbol(`content length`),
		kMockAgent: Symbol(`mock agent`),
		kMockAgentSet: Symbol(`mock agent set`),
		kMockAgentGet: Symbol(`mock agent get`),
		kMockDispatch: Symbol(`mock dispatch`),
		kClose: Symbol(`close`),
		kOriginalClose: Symbol(`original agent close`),
		kOriginalDispatch: Symbol(`original dispatch`),
		kOrigin: Symbol(`origin`),
		kIsMockActive: Symbol(`is mock active`),
		kNetConnect: Symbol(`net connect`),
		kGetNetConnect: Symbol(`get net connect`),
		kConnected: Symbol(`connected`),
		kIgnoreTrailingSlash: Symbol(`ignore trailing slash`),
		kMockAgentMockCallHistoryInstance: Symbol(`mock agent mock call history name`),
		kMockAgentRegisterCallHistory: Symbol(`mock agent register mock call history`),
		kMockAgentAddCallHistoryLog: Symbol(`mock agent add call history log`),
		kMockAgentIsCallHistoryEnabled: Symbol(`mock agent is call history enabled`),
		kMockAgentAcceptsNonStandardSearchParameters: Symbol(`mock agent accepts non standard search parameters`),
		kMockCallHistoryAddLog: Symbol(`mock call history add log`),
		kTotalDispatchCount: Symbol(`total dispatch count`)
	};
})), Q$1 = /* @__PURE__ */ c$2(((e, t) => {
	let { MockNotMatchedError: r } = se(), { kDispatches: i, kMockAgent: o, kOriginalDispatch: s, kOrigin: l, kGetNetConnect: u, kTotalDispatchCount: d } = Z$1(), { serializePathWithQuery: f } = c(), { STATUS_CODES: p } = (/* @__PURE__ */ n())(`node:http`), { types: { isPromise: m } } = (/* @__PURE__ */ n())(`node:util`), { InvalidArgumentError: h } = a();
	function g(e, t) {
		return typeof e == `string` ? e === t : e instanceof RegExp ? e.test(t) : typeof e == `function` && e(t) === !0;
	}
	function _(e) {
		return Object.fromEntries(Object.entries(e).map(([e, t]) => [e.toLocaleLowerCase(), t]));
	}
	function v(e, t) {
		if (Array.isArray(e)) {
			for (let n = 0; n < e.length; n += 2) if (e[n].toLocaleLowerCase() === t.toLocaleLowerCase()) return e[n + 1];
		} else return typeof e.get == `function` ? e.get(t) : _(e)[t.toLocaleLowerCase()];
	}
	function y(e) {
		let t = e.slice(), n = [];
		for (let e = 0; e < t.length; e += 2) n.push([t[e], t[e + 1]]);
		return Object.fromEntries(n);
	}
	function b(e, t) {
		if (typeof e.headers == `function`) return Array.isArray(t) && (t = y(t)), e.headers(t ? _(t) : {});
		if (e.headers === void 0) return !0;
		if (typeof t != `object` || typeof e.headers != `object`) return !1;
		for (let [n, r] of Object.entries(e.headers)) if (!g(r, v(t, n))) return !1;
		return !0;
	}
	function x(e) {
		if (typeof e != `string`) return e;
		let t = e.split(`?`, 3);
		if (t.length !== 2) return e;
		let n = new URLSearchParams(t.pop());
		return n.sort(), [...t, n.toString()].join(`?`);
	}
	function S(e, { path: t, method: n, body: r, headers: i }) {
		let a = g(e.path, t), o = g(e.method, n), s = e.body === void 0 || g(e.body, r), c = b(e, i);
		return a && o && s && c;
	}
	function C(e) {
		return Buffer.isBuffer(e) || e instanceof Uint8Array || e instanceof ArrayBuffer ? e : typeof e == `object` ? JSON.stringify(e) : e ? e.toString() : ``;
	}
	function w(e, t) {
		let n = t.query ? f(t.path, t.query) : t.path, i = typeof n == `string` ? x(n) : n, a = E(i), o = e.filter(({ consumed: e }) => !e).filter(({ path: e, ignoreTrailingSlash: t }) => t ? g(E(x(e)), a) : g(x(e), i));
		if (o.length === 0) throw new r(`Mock dispatch not matched for path '${i}'`);
		if ((o = o.filter(({ method: e }) => g(e, t.method))).length === 0) throw new r(`Mock dispatch not matched for method '${t.method}' on path '${i}'`);
		if ((o = o.filter(({ body: e }) => e === void 0 || g(e, t.body))).length === 0) throw new r(`Mock dispatch not matched for body '${t.body}' on path '${i}'`);
		if ((o = o.filter((e) => b(e, t.headers))).length === 0) {
			let e = typeof t.headers == `object` ? JSON.stringify(t.headers) : t.headers;
			throw new r(`Mock dispatch not matched for headers '${e}' on path '${i}'`);
		}
		return o[0];
	}
	function T(e, t) {
		let n = e.findIndex((e) => e.consumed ? S(e, t) : !1);
		n !== -1 && e.splice(n, 1);
	}
	function E(e) {
		for (; e.endsWith(`/`);) e = e.slice(0, -1);
		return e.length === 0 && (e = `/`), e;
	}
	function D(e) {
		let { path: t, method: n, body: r, headers: i, query: a } = e;
		return {
			path: t,
			method: n,
			body: r,
			headers: i,
			query: a
		};
	}
	function O(e) {
		let t = Object.keys(e), n = [];
		for (let r = 0; r < t.length; ++r) {
			let i = t[r], a = e[i], o = Buffer.from(`${i}`);
			if (Array.isArray(a)) for (let e = 0; e < a.length; ++e) n.push(o, Buffer.from(`${a[e]}`));
			else n.push(o, Buffer.from(`${a}`));
		}
		return n;
	}
	function k(e) {
		return p[e] || `unknown`;
	}
	function A(e, t) {
		let n = D(e), r = w(this[i], n);
		r.timesInvoked++, r.data.callback && (r.data = {
			...r.data,
			...r.data.callback(e)
		});
		let { data: { statusCode: a, data: o, headers: s, trailers: c, error: l }, delay: u, persist: d } = r, { timesInvoked: f, times: p } = r;
		if (r.consumed = !d && f >= p, r.pending = f < p, l !== null) return T(this[i], n), t.onError(l), !0;
		let h = !1, g = null;
		t.onConnect?.(function(e) {
			h || (h = !0, g !== null && (clearTimeout(g), g = null), t.onError(e));
		}, null), typeof u == `number` && u > 0 ? g = setTimeout(() => {
			g = null, _(this[i]);
		}, u) : _(this[i]);
		function _(r, i = o) {
			if (h) return;
			let l = Array.isArray(e.headers) ? y(e.headers) : e.headers, u = typeof i == `function` ? i({
				...e,
				headers: l
			}) : i;
			if (m(u)) return u.then((e) => _(r, e));
			if (h) return;
			let d = C(u), f = O(s), p = O(c);
			t.onHeaders?.(a, f, v, k(a)), t.onData?.(Buffer.from(d)), t.onComplete?.(p), T(r, n);
		}
		function v() {}
		return !0;
	}
	function j(e, t) {
		let n = new URL(t);
		return !!(e === !0 || Array.isArray(e) && e.some((e) => g(e, n.host)));
	}
	t.exports = {
		getResponseData: C,
		getMockDispatch: w,
		addMockDispatch: function(e, t, n, r) {
			let i = {
				timesInvoked: 0,
				times: 1,
				persist: !1,
				consumed: !1,
				...r
			}, a = typeof n == `function` ? { callback: n } : { ...n }, o = {
				...i,
				...t,
				pending: !0,
				data: {
					error: null,
					...a
				}
			};
			return e.push(o), e[d] = (e[d] || 0) + 1, o;
		},
		deleteMockDispatch: T,
		buildKey: D,
		generateKeyValues: O,
		matchValue: g,
		getResponse: async function(e) {
			let t = [];
			for await (let n of e) t.push(n);
			return Buffer.concat(t).toString(`utf8`);
		},
		getStatusText: k,
		mockDispatch: A,
		buildMockDispatch: function() {
			let e = this[o], t = this[l], n = this[s];
			return function(a, o) {
				if (e.isMockActive) try {
					A.call(this, a, o);
				} catch (s) {
					if (s.code === `UND_MOCK_ERR_MOCK_NOT_MATCHED`) {
						let c = e[u](), l = this[i][d] || this[i].length, f = `, ${this[i].filter(({ consumed: e }) => !e).length} interceptor(s) remaining out of ${l} defined`;
						if (c === !1) throw new r(`${s.message}: subsequent request to origin ${t} was not allowed (net.connect disabled)${f}`);
						if (j(c, t)) n.call(this, a, o);
						else throw new r(`${s.message}: subsequent request to origin ${t} was not allowed (net.connect is not enabled for this origin)${f}`);
					} else throw s;
				}
				else n.call(this, a, o);
			};
		},
		checkNetConnect: j,
		buildAndValidateMockOptions: function(e) {
			let { agent: t, ...n } = e;
			if (`enableCallHistory` in n && typeof n.enableCallHistory != `boolean`) throw new h(`options.enableCallHistory must to be a boolean`);
			if (`acceptNonStandardSearchParameters` in n && typeof n.acceptNonStandardSearchParameters != `boolean`) throw new h(`options.acceptNonStandardSearchParameters must to be a boolean`);
			if (`ignoreTrailingSlash` in n && typeof n.ignoreTrailingSlash != `boolean`) throw new h(`options.ignoreTrailingSlash must to be a boolean`);
			return n;
		},
		getHeaderByName: v,
		buildHeadersFromArray: y,
		normalizeSearchParams: function(e) {
			if (typeof e != `string`) return e;
			let t = new URLSearchParams(e), n = new URLSearchParams();
			for (let [e, r] of t.entries()) if (e = e.replace(`[]`, ``), /^(['"]).*\1$/.test(r)) n.append(e, r);
			else if (r.includes(`,`)) {
				let t = r.split(`,`);
				for (let r of t) n.append(e, r);
			} else n.append(e, r);
			return n;
		},
		normalizeOrigin: function(e) {
			return typeof e != `string` && !(e instanceof URL) ? e : e instanceof URL ? e.origin : e.toLowerCase();
		}
	};
})), ce = /* @__PURE__ */ c$2(((e, t) => {
	let { getResponseData: n, buildKey: r, addMockDispatch: i } = Q$1(), { kDispatches: o, kDispatchKey: s, kDefaultHeaders: l, kDefaultTrailers: u, kContentLength: d, kMockDispatch: f, kIgnoreTrailingSlash: p } = Z$1(), { InvalidArgumentError: m } = a(), { serializePathWithQuery: h } = c();
	var g = class {
		constructor(e) {
			this[f] = e;
		}
		delay(e) {
			if (typeof e != `number` || !Number.isInteger(e) || e <= 0) throw new m(`waitInMs must be a valid integer > 0`);
			return this[f].delay = e, this;
		}
		persist() {
			return this[f].persist = !0, this;
		}
		times(e) {
			if (typeof e != `number` || !Number.isInteger(e) || e <= 0) throw new m(`repeatTimes must be a valid integer > 0`);
			return this[f].times = e, this;
		}
	}, _ = class {
		constructor(e, t) {
			if (typeof e != `object`) throw new m(`opts must be an object`);
			if (e.path === void 0) throw new m(`opts.path must be defined`);
			if (e.method === void 0 && (e.method = `GET`), typeof e.path == `string`) {
				if (e.query) e.path = h(e.path, e.query);
				else {
					let t = new URL(e.path, `data://`);
					e.path = t.pathname + t.search;
				}
			}
			typeof e.method == `string` && (e.method = e.method.toUpperCase()), this[s] = r(e), this[o] = t, this[p] = e.ignoreTrailingSlash ?? !1, this[l] = {}, this[u] = {}, this[d] = !1;
		}
		createMockScopeDispatchData({ statusCode: e, data: t, responseOptions: r }) {
			let i = n(t), a = this[d] ? { "content-length": i.length } : {};
			return {
				statusCode: e,
				data: t,
				headers: {
					...this[l],
					...a,
					...r.headers
				},
				trailers: {
					...this[u],
					...r.trailers
				}
			};
		}
		validateReplyParameters(e) {
			if (e.statusCode === void 0) throw new m(`statusCode must be defined`);
			if (typeof e.responseOptions != `object` || e.responseOptions === null) throw new m(`responseOptions must be an object`);
		}
		reply(e) {
			if (typeof e == `function`) return new g(i(this[o], this[s], (t) => {
				let n = e(t);
				if (typeof n != `object` || !n) throw new m(`reply options callback must return an object`);
				let r = {
					data: ``,
					responseOptions: {},
					...n
				};
				return this.validateReplyParameters(r), { ...this.createMockScopeDispatchData(r) };
			}, { ignoreTrailingSlash: this[p] }));
			let t = {
				statusCode: e,
				data: arguments[1] === void 0 ? `` : arguments[1],
				responseOptions: arguments[2] === void 0 ? {} : arguments[2]
			};
			this.validateReplyParameters(t);
			let n = this.createMockScopeDispatchData(t);
			return new g(i(this[o], this[s], n, { ignoreTrailingSlash: this[p] }));
		}
		replyWithError(e) {
			if (e === void 0) throw new m(`error must be defined`);
			return new g(i(this[o], this[s], { error: e }, { ignoreTrailingSlash: this[p] }));
		}
		defaultReplyHeaders(e) {
			if (e === void 0) throw new m(`headers must be defined`);
			return this[l] = e, this;
		}
		defaultReplyTrailers(e) {
			if (e === void 0) throw new m(`trailers must be defined`);
			return this[u] = e, this;
		}
		replyContentLength() {
			return this[d] = !0, this;
		}
	};
	t.exports.MockInterceptor = _, t.exports.MockScope = g;
})), le = /* @__PURE__ */ c$2(((e, t) => {
	let { promisify: i } = (/* @__PURE__ */ n())(`node:util`), o = F(), { buildMockDispatch: s } = Q$1(), { kDispatches: c, kMockAgent: l, kClose: u, kOriginalClose: d, kOrigin: f, kOriginalDispatch: p, kConnected: m, kIgnoreTrailingSlash: h } = Z$1(), { MockInterceptor: g } = ce(), _ = r(), { InvalidArgumentError: v } = a();
	t.exports = class extends o {
		constructor(e, t) {
			if (!t || !t.agent || typeof t.agent.dispatch != `function`) throw new v(`Argument opts.agent must implement Agent`);
			super(e, t), this[l] = t.agent, this[f] = e, this[h] = t.ignoreTrailingSlash ?? !1, this[c] = [], this[m] = 1, this[p] = this.dispatch, this[d] = this.close.bind(this), this.dispatch = s.call(this), this.close = this[u];
		}
		get [_.kConnected]() {
			return this[m];
		}
		intercept(e) {
			return new g(e && {
				ignoreTrailingSlash: this[h],
				...e
			}, this[c]);
		}
		cleanMocks() {
			this[c] = [];
		}
		async [u]() {
			await i(this[d])(), this[m] = 0, this[l][_.kClients].delete(this[f]);
		}
	};
})), ue = /* @__PURE__ */ c$2(((e, t) => {
	let { kMockCallHistoryAddLog: n } = Z$1(), { InvalidArgumentError: r } = a();
	function i(e, t, n, i, a) {
		switch (t.operator) {
			case `OR`: return i.push(...n(e, a)), i;
			case `AND`: return n(e, i);
			default: throw new r(`options.operator must to be a case insensitive string equal to 'OR' or 'AND'`);
		}
	}
	function o(e = {}) {
		let t = {};
		if (`operator` in e) {
			if (typeof e.operator != `string` || e.operator.toUpperCase() !== `OR` && e.operator.toUpperCase() !== `AND`) throw new r(`options.operator must to be a case insensitive string equal to 'OR' or 'AND'`);
			return {
				...t,
				operator: e.operator.toUpperCase()
			};
		}
		return t;
	}
	function s(e) {
		return (t, n) => {
			if (typeof t == `string` || t == null) return n.filter((n) => n[e] === t);
			if (t instanceof RegExp) return n.filter((n) => t.test(n[e]));
			throw new r(`${e} parameter should be one of string, regexp, undefined or null`);
		};
	}
	var c = class {
		constructor(e = {}) {
			this.body = e.body, this.headers = e.headers, this.method = e.method;
			let t = function(e) {
				try {
					let t = new URL(e.path, e.origin);
					return t.search.length === 0 && (t.search = new URLSearchParams(e.query).toString()), t;
				} catch (e) {
					throw new r(`An error occurred when computing MockCallHistoryLog.url`, { cause: e });
				}
			}(e);
			this.fullUrl = t.toString(), this.origin = t.origin, this.path = t.pathname, this.searchParams = Object.fromEntries(t.searchParams), this.protocol = t.protocol, this.host = t.host, this.port = t.port, this.hash = t.hash;
		}
		toMap() {
			return /* @__PURE__ */ new Map([
				[`protocol`, this.protocol],
				[`host`, this.host],
				[`port`, this.port],
				[`origin`, this.origin],
				[`path`, this.path],
				[`hash`, this.hash],
				[`searchParams`, this.searchParams],
				[`fullUrl`, this.fullUrl],
				[`method`, this.method],
				[`body`, this.body],
				[`headers`, this.headers]
			]);
		}
		toString() {
			let e = ``;
			return this.toMap().forEach((t, n) => {
				(typeof t == `string` || t == null) && (e = `${e}${n}->${t}|`), (typeof t == `object` && t || Array.isArray(t)) && (e = `${e}${n}->${JSON.stringify(t)}|`);
			}), e.slice(0, -1);
		}
	}, l = class {
		logs = [];
		calls() {
			return this.logs;
		}
		firstCall() {
			return this.logs.at(0);
		}
		lastCall() {
			return this.logs.at(-1);
		}
		nthCall(e) {
			if (typeof e != `number`) throw new r(`nthCall must be called with a number`);
			if (!Number.isInteger(e)) throw new r(`nthCall must be called with an integer`);
			if (Math.sign(e) !== 1) throw new r(`nthCall must be called with a positive value. use firstCall or lastCall instead`);
			return this.logs.at(e - 1);
		}
		filterCalls(e, t) {
			if (this.logs.length === 0) return this.logs;
			if (typeof e == `function`) return this.logs.filter(e);
			if (e instanceof RegExp) return this.logs.filter((t) => e.test(t.toString()));
			if (typeof e == `object` && e) {
				if (Object.keys(e).length === 0) return this.logs;
				let n = {
					operator: `OR`,
					...o(t)
				}, r = n.operator === `AND` ? this.logs : [];
				return `protocol` in e && (r = i(e.protocol, n, this.filterCallsByProtocol, r, this.logs)), `host` in e && (r = i(e.host, n, this.filterCallsByHost, r, this.logs)), `port` in e && (r = i(e.port, n, this.filterCallsByPort, r, this.logs)), `origin` in e && (r = i(e.origin, n, this.filterCallsByOrigin, r, this.logs)), `path` in e && (r = i(e.path, n, this.filterCallsByPath, r, this.logs)), `hash` in e && (r = i(e.hash, n, this.filterCallsByHash, r, this.logs)), `fullUrl` in e && (r = i(e.fullUrl, n, this.filterCallsByFullUrl, r, this.logs)), `method` in e && (r = i(e.method, n, this.filterCallsByMethod, r, this.logs)), [...new Set(r)];
			}
			throw new r(`criteria parameter should be one of function, regexp, or object`);
		}
		filterCallsByProtocol = s.call(this, `protocol`);
		filterCallsByHost = s.call(this, `host`);
		filterCallsByPort = s.call(this, `port`);
		filterCallsByOrigin = s.call(this, `origin`);
		filterCallsByPath = s.call(this, `path`);
		filterCallsByHash = s.call(this, `hash`);
		filterCallsByFullUrl = s.call(this, `fullUrl`);
		filterCallsByMethod = s.call(this, `method`);
		clear() {
			this.logs = [];
		}
		[n](e) {
			let t = new c(e);
			return this.logs.push(t), t;
		}
		*[Symbol.iterator]() {
			for (let e of this.calls()) yield e;
		}
	};
	t.exports.MockCallHistory = l, t.exports.MockCallHistoryLog = c;
})), de = /* @__PURE__ */ c$2(((e, t) => {
	let { promisify: i } = (/* @__PURE__ */ n())(`node:util`), o = R(), { buildMockDispatch: s } = Q$1(), { kDispatches: c, kMockAgent: l, kClose: u, kOriginalClose: d, kOrigin: f, kOriginalDispatch: p, kConnected: m, kIgnoreTrailingSlash: h } = Z$1(), { MockInterceptor: g } = ce(), _ = r(), { InvalidArgumentError: v } = a();
	t.exports = class extends o {
		constructor(e, t) {
			if (!t || !t.agent || typeof t.agent.dispatch != `function`) throw new v(`Argument opts.agent must implement Agent`);
			super(e, t), this[l] = t.agent, this[f] = e, this[h] = t.ignoreTrailingSlash ?? !1, this[c] = [], this[m] = 1, this[p] = this.dispatch, this[d] = this.close.bind(this), this.dispatch = s.call(this), this.close = this[u];
		}
		get [_.kConnected]() {
			return this[m];
		}
		intercept(e) {
			return new g(e && {
				ignoreTrailingSlash: this[h],
				...e
			}, this[c]);
		}
		cleanMocks() {
			this[c] = [];
		}
		async [u]() {
			await i(this[d])(), this[m] = 0, this[l][_.kClients].delete(this[f]);
		}
	};
})), et = /* @__PURE__ */ c$2(((e, t) => {
	let { Transform: r } = (/* @__PURE__ */ n())(`node:stream`), { Console: i } = (/* @__PURE__ */ n())(`node:console`), a = process.versions.icu ? `✅` : `Y `, o = process.versions.icu ? `❌` : `N `;
	t.exports = class {
		constructor({ disableColors: e } = {}) {
			this.transform = new r({ transform(e, t, n) {
				n(null, e);
			} }), this.logger = new i({
				stdout: this.transform,
				inspectOptions: { colors: !e && !process.env.CI }
			});
		}
		format(e) {
			let t = e.map(({ method: e, path: t, data: { statusCode: n }, persist: r, times: i, timesInvoked: s, origin: c }) => ({
				Method: e,
				Origin: c,
				Path: t,
				"Status code": n,
				Persistent: r ? a : o,
				Invocations: s,
				Remaining: r ? 1 / 0 : i - s
			}));
			return this.logger.table(t), this.transform.read().toString();
		}
	};
})), tt = /* @__PURE__ */ c$2(((e, t) => {
	let { kClients: n } = r(), i = V(), { kAgent: o, kMockAgentSet: s, kMockAgentGet: c, kDispatches: l, kIsMockActive: u, kNetConnect: d, kGetNetConnect: f, kOptions: m, kFactory: h, kMockAgentRegisterCallHistory: g, kMockAgentIsCallHistoryEnabled: _, kMockAgentAddCallHistoryLog: v, kMockAgentMockCallHistoryInstance: y, kMockAgentAcceptsNonStandardSearchParameters: b, kMockCallHistoryAddLog: x, kIgnoreTrailingSlash: S } = Z$1(), C = le(), w = de(), { matchValue: T, normalizeSearchParams: E, buildAndValidateMockOptions: D, normalizeOrigin: O } = Q$1(), { InvalidArgumentError: k, UndiciError: A } = a(), j = p(), M = et(), { MockCallHistory: N } = ue();
	t.exports = class extends j {
		constructor(e = {}) {
			super(e);
			let t = D(e);
			if (this[d] = !0, this[u] = !0, this[_] = t.enableCallHistory ?? !1, this[b] = t.acceptNonStandardSearchParameters ?? !1, this[S] = t.ignoreTrailingSlash ?? !1, e?.agent && typeof e.agent.dispatch != `function`) throw new k(`Argument opts.agent must implement Agent`);
			let r = e?.agent ? e.agent : new i(e);
			this[o] = r, this[n] = r[n], this[m] = t, this[_] && this[g]();
		}
		get(e) {
			let t = O(e), n = this[S] ? t.replace(/\/$/, ``) : t, r = this[c](n);
			return r || (r = this[h](n), this[s](n, r)), r;
		}
		dispatch(e, t) {
			e.origin = O(e.origin), this.get(e.origin), this[v](e);
			let n = this[b], r = { ...e };
			if (n && r.path) {
				let [e, t] = r.path.split(`?`);
				r.path = `${e}?${E(t, n)}`;
			}
			return this[o].dispatch(r, t);
		}
		async close() {
			this.clearCallHistory(), await this[o].close(), this[n].clear();
		}
		deactivate() {
			this[u] = !1;
		}
		activate() {
			this[u] = !0;
		}
		enableNetConnect(e) {
			if (typeof e == `string` || typeof e == `function` || e instanceof RegExp) Array.isArray(this[d]) ? this[d].push(e) : this[d] = [e];
			else if (e === void 0) this[d] = !0;
			else throw new k(`Unsupported matcher. Must be one of String|Function|RegExp.`);
		}
		disableNetConnect() {
			this[d] = !1;
		}
		enableCallHistory() {
			return this[_] = !0, this;
		}
		disableCallHistory() {
			return this[_] = !1, this;
		}
		getCallHistory() {
			return this[y];
		}
		clearCallHistory() {
			this[y] !== void 0 && this[y].clear();
		}
		get isMockActive() {
			return this[u];
		}
		[g]() {
			this[y] === void 0 && (this[y] = new N());
		}
		[v](e) {
			this[_] && (this[g](), this[y][x](e));
		}
		[s](e, t) {
			this[n].set(e, {
				count: 0,
				dispatcher: t
			});
		}
		[h](e) {
			let t = Object.assign({ agent: this }, this[m]);
			return this[m] && this[m].connections === 1 ? new C(e, t) : new w(e, t);
		}
		[c](e) {
			let t = this[n].get(e);
			if (t?.dispatcher) return t.dispatcher;
			if (typeof e != `string`) {
				let t = this[h](`http://localhost:9999`);
				return this[s](e, t), t;
			}
			for (let [t, r] of Array.from(this[n])) if (r && typeof t != `string` && T(t, e)) {
				let t = this[h](e);
				return this[s](e, t), t[l] = r.dispatcher[l], t;
			}
		}
		[f]() {
			return this[d];
		}
		pendingInterceptors() {
			let e = this[n];
			return Array.from(e.entries()).flatMap(([e, t]) => t.dispatcher[l].map((t) => ({
				...t,
				origin: e
			}))).filter(({ pending: e }) => e);
		}
		assertNoPendingInterceptors({ pendingInterceptorsFormatter: e = new M() } = {}) {
			let t = this.pendingInterceptors();
			if (t.length !== 0) throw new A(t.length === 1 ? `1 interceptor is pending:

${e.format(t)}`.trim() : `${t.length} interceptors are pending:

${e.format(t)}`.trim());
		}
	};
})), nt = /* @__PURE__ */ c$2(((e, t) => {
	let { InvalidArgumentError: r } = a(), { runtimeFeatures: i } = E(), o = i.has(`crypto`) ? (/* @__PURE__ */ n())(`node:crypto`) : null, s = o?.hash ? (e) => o.hash(`sha256`, e, `base64url`) : (e) => Buffer.from(e).toString(`base64url`);
	function c(e) {
		return Array.isArray(e) && !(e.length & 1);
	}
	let l = [
		`record`,
		`playback`,
		`update`
	];
	t.exports = {
		createHeaderFilters: function(e = {}) {
			let { ignoreHeaders: t = [], excludeHeaders: n = [], matchHeaders: r = [], caseSensitive: i = !1 } = e;
			return {
				ignore: new Set(t.map((e) => i ? e : e.toLowerCase())),
				exclude: new Set(n.map((e) => i ? e : e.toLowerCase())),
				match: new Set(r.map((e) => i ? e : e.toLowerCase()))
			};
		},
		hashId: s,
		isUndiciHeaders: c,
		normalizeHeaders: function(e) {
			let t = {};
			if (!e) return t;
			if (c(e)) {
				for (let n = 0; n < e.length; n += 2) {
					let r = e[n], i = e[n + 1];
					if (r && i !== void 0) {
						let e = Buffer.isBuffer(r) ? r.toString() : r, n = Buffer.isBuffer(i) ? i.toString() : i;
						t[e.toLowerCase()] = n;
					}
				}
				return t;
			}
			if (e && typeof e == `object`) for (let [n, r] of Object.entries(e)) n && typeof n == `string` && (t[n.toLowerCase()] = Array.isArray(r) ? r.join(`, `) : String(r));
			return t;
		},
		isUrlExcludedFactory: function(e = []) {
			return e.length === 0 ? () => !1 : function(t) {
				let n;
				for (let r of e) if (typeof r == `string`) {
					if ((n ||= t.toLowerCase()).includes(r.toLowerCase())) return !0;
				} else if (r instanceof RegExp && r.test(t)) return !0;
				return !1;
			};
		},
		validateSnapshotMode: function(e) {
			if (!l.includes(e)) throw new r(`Invalid snapshot mode: ${e}. Must be one of: ${l.join(`, `)}`);
		}
	};
})), rt = /* @__PURE__ */ c$2(((e, t) => {
	let { writeFile: r, readFile: i, mkdir: o } = (/* @__PURE__ */ n())(`node:fs/promises`), { dirname: s, resolve: c } = (/* @__PURE__ */ n())(`node:path`), { setTimeout: l, clearTimeout: u } = (/* @__PURE__ */ n())(`node:timers`), { InvalidArgumentError: d, UndiciError: f } = a(), { hashId: p, isUrlExcludedFactory: m, normalizeHeaders: h, createHeaderFilters: g } = nt();
	function _(e, t, n = {}) {
		let r = new URL(e.path, e.origin), i = e._normalizedHeaders || h(e.headers);
		return e._normalizedHeaders ||= i, {
			method: e.method || `GET`,
			url: n.matchQuery === !1 ? `${r.origin}${r.pathname}` : r.toString(),
			headers: v(i, t, n),
			body: n.matchBody !== !1 && e.body ? String(e.body) : ``
		};
	}
	function v(e, t, n = {}) {
		if (!e || typeof e != `object`) return {};
		let { caseSensitive: r = !1 } = n, i = {}, { ignore: a, exclude: o, match: s } = t;
		for (let [t, n] of Object.entries(e)) {
			let e = r ? t : t.toLowerCase();
			o.has(e) || a.has(e) || (s.size === 0 || s.has(e)) && (i[e] = n);
		}
		return i;
	}
	function y(e, t, n = {}) {
		if (!e || typeof e != `object`) return {};
		let { caseSensitive: r = !1 } = n, i = {}, { exclude: a } = t;
		for (let [t, n] of Object.entries(e)) {
			let e = r ? t : t.toLowerCase();
			a.has(e) || (i[e] = n);
		}
		return i;
	}
	function b(e) {
		let t = [e.method, e.url];
		if (e.headers && typeof e.headers == `object`) {
			let n = Object.keys(e.headers).sort();
			for (let r of n) {
				let n = Array.isArray(e.headers[r]) ? e.headers[r] : [e.headers[r]];
				t.push(r);
				for (let e of n.sort()) t.push(String(e));
			}
		}
		t.push(e.body);
		let n = t.join(`|`);
		return p(n);
	}
	t.exports = {
		SnapshotRecorder: class {
			#e;
			#t;
			#n = /* @__PURE__ */ new Map();
			#r;
			#i = 1 / 0;
			#a = !1;
			#o;
			constructor(e = {}) {
				this.#r = e.snapshotPath, this.#i = e.maxSnapshots || 1 / 0, this.#a = e.autoFlush || !1, this.flushInterval = e.flushInterval || 3e4, this._flushTimer = null, this.matchOptions = {
					matchHeaders: e.matchHeaders || [],
					ignoreHeaders: e.ignoreHeaders || [],
					excludeHeaders: e.excludeHeaders || [],
					matchBody: e.matchBody !== !1,
					matchQuery: e.matchQuery !== !1,
					caseSensitive: e.caseSensitive || !1
				}, this.#o = g(this.matchOptions), this.shouldRecord = e.shouldRecord || (() => !0), this.shouldPlayback = e.shouldPlayback || (() => !0), this.#t = m(e.excludeUrls), this.#a && this.#r && this.#s();
			}
			async record(e, t) {
				if (!this.shouldRecord(e) || this.isUrlExcluded(e)) return;
				let n = _(e, this.#o, this.matchOptions), r = b(n), i = h(t.headers), a = {
					statusCode: t.statusCode,
					headers: y(i, this.#o, this.matchOptions),
					body: Buffer.isBuffer(t.body) ? t.body.toString(`base64`) : Buffer.from(String(t.body || ``)).toString(`base64`),
					trailers: t.trailers
				};
				if (this.#n.size >= this.#i && !this.#n.has(r)) {
					let e = this.#n.keys().next().value;
					this.#n.delete(e);
				}
				let o = this.#n.get(r);
				o && o.responses ? (o.responses.push(a), o.timestamp = (/* @__PURE__ */ new Date()).toISOString()) : this.#n.set(r, {
					request: n,
					responses: [a],
					callCount: 0,
					timestamp: (/* @__PURE__ */ new Date()).toISOString()
				}), this.#a && this.#r && this.#l();
			}
			isUrlExcluded(e) {
				let t = new URL(e.path, e.origin).toString();
				return this.#t(t);
			}
			findSnapshot(e) {
				if (!this.shouldPlayback(e) || this.isUrlExcluded(e)) return;
				let t = b(_(e, this.#o, this.matchOptions)), n = this.#n.get(t);
				if (!n) return;
				let r = n.callCount || 0, i = Math.min(r, n.responses.length - 1);
				return n.callCount = r + 1, {
					...n,
					response: n.responses[i]
				};
			}
			async loadSnapshots(e) {
				let t = e || this.#r;
				if (!t) throw new d(`Snapshot path is required`);
				try {
					let e = await i(c(t), `utf8`), n = JSON.parse(e);
					if (Array.isArray(n)) {
						this.#n.clear();
						for (let { hash: e, snapshot: t } of n) this.#n.set(e, t);
					} else this.#n = new Map(Object.entries(n));
				} catch (e) {
					if (e.code === `ENOENT`) this.#n.clear();
					else throw new f(`Failed to load snapshots from ${t}`, { cause: e });
				}
			}
			async saveSnapshots(e) {
				let t = e || this.#r;
				if (!t) throw new d(`Snapshot path is required`);
				let n = c(t);
				await o(s(n), { recursive: !0 });
				let i = Array.from(this.#n.entries()).map(([e, t]) => ({
					hash: e,
					snapshot: t
				}));
				await r(n, JSON.stringify(i, null, 2), { flush: !0 });
			}
			clear() {
				this.#n.clear();
			}
			getSnapshots() {
				return Array.from(this.#n.values());
			}
			size() {
				return this.#n.size;
			}
			resetCallCounts() {
				for (let e of this.#n.values()) e.callCount = 0;
			}
			deleteSnapshot(e) {
				let t = b(_(e, this.#o, this.matchOptions));
				return this.#n.delete(t);
			}
			getSnapshotInfo(e) {
				let t = b(_(e, this.#o, this.matchOptions)), n = this.#n.get(t);
				return n ? {
					hash: t,
					request: n.request,
					responseCount: n.responses ? n.responses.length : +!!n.response,
					callCount: n.callCount || 0,
					timestamp: n.timestamp
				} : null;
			}
			replaceSnapshots(e) {
				if (this.#n.clear(), Array.isArray(e)) for (let { hash: t, snapshot: n } of e) this.#n.set(t, n);
				else e && typeof e == `object` && (this.#n = new Map(Object.entries(e)));
			}
			#s() {
				return this.#l();
			}
			#c() {
				this.#e &&= (u(this.#e), this.saveSnapshots().catch(() => {}), null);
			}
			#l() {
				this.#e = l(() => {
					this.saveSnapshots().catch(() => {}), this.#a ? this.#e?.refresh() : this.#e = null;
				}, 1e3);
			}
			destroy() {
				this.#c(), this.#e &&= (u(this.#e), null);
			}
			async close() {
				this.#r && this.#n.size !== 0 && await this.saveSnapshots(), this.destroy();
			}
		},
		formatRequestKey: _,
		createRequestHash: b,
		filterHeadersForMatching: v,
		filterHeadersForStorage: y,
		createHeaderFilters: g
	};
})), $$1 = /* @__PURE__ */ c$2(((e, t) => {
	let n = V(), r = tt(), { SnapshotRecorder: i } = rt(), o = f(), { InvalidArgumentError: s, UndiciError: c } = a(), { validateSnapshotMode: l } = nt(), u = Symbol(`kSnapshotRecorder`), d = Symbol(`kSnapshotMode`), p = Symbol(`kSnapshotPath`), m = Symbol(`kSnapshotLoaded`), h = Symbol(`kRealAgent`), g = !1;
	t.exports = class extends r {
		constructor(e = {}) {
			g ||= (process.emitWarning(`SnapshotAgent is experimental and subject to change`, `ExperimentalWarning`), !0);
			let { mode: t = `record`, snapshotPath: r = null, ...a } = e;
			if (super(a), l(t), (t === `playback` || t === `update`) && !r) throw new s(`snapshotPath is required when mode is '${t}'`);
			this[d] = t, this[p] = r, this[u] = new i({
				snapshotPath: this[p],
				mode: this[d],
				maxSnapshots: e.maxSnapshots,
				autoFlush: e.autoFlush,
				flushInterval: e.flushInterval,
				matchHeaders: e.matchHeaders,
				ignoreHeaders: e.ignoreHeaders,
				excludeHeaders: e.excludeHeaders,
				matchBody: e.matchBody,
				matchQuery: e.matchQuery,
				caseSensitive: e.caseSensitive,
				shouldRecord: e.shouldRecord,
				shouldPlayback: e.shouldPlayback,
				excludeUrls: e.excludeUrls
			}), this[m] = !1, (this[d] === `record` || this[d] === `update` || this[d] === `playback` && e.excludeUrls && e.excludeUrls.length > 0) && (this[h] = new n(e)), (this[d] === `playback` || this[d] === `update`) && this[p] && this.loadSnapshots().catch(() => {});
		}
		dispatch(e, t) {
			t = o.wrap(t);
			let n = this[d];
			if (this[u].isUrlExcluded(e)) return this[h].dispatch(e, t);
			if (n === `playback` || n === `update`) {
				if (!this[m]) return this.#e(e, t);
				let r = this[u].findSnapshot(e);
				if (r) return this.#n(r, t);
				if (n === `update`) return this.#t(e, t);
				{
					let n = new c(`No snapshot found for ${e.method || `GET`} ${e.path}`);
					if (t.onError) {
						t.onError(n);
						return;
					}
					throw n;
				}
			}
			if (n === `record`) return this.#t(e, t);
		}
		async #e(e, t) {
			return await this.loadSnapshots(), this.dispatch(e, t);
		}
		#t(e, t) {
			let n = {
				statusCode: null,
				headers: {},
				trailers: {},
				body: []
			}, r = this;
			return this[h].dispatch(e, {
				onRequestStart(e, n) {
					return t.onRequestStart(e, {
						...n,
						history: this.history
					});
				},
				onRequestUpgrade(e, n, r, i) {
					return t.onRequestUpgrade(e, n, r, i);
				},
				onResponseStart(e, r, i, a) {
					return n.statusCode = r, n.headers = i, t.onResponseStart(e, r, i, a);
				},
				onResponseData(e, r) {
					return n.body.push(r), t.onResponseData(e, r);
				},
				onResponseEnd(i, a) {
					n.trailers = a;
					let o = Buffer.concat(n.body);
					r[u].record(e, {
						statusCode: n.statusCode,
						headers: n.headers,
						body: o,
						trailers: n.trailers
					}).then(() => t.onResponseEnd(i, a)).catch((e) => t.onResponseError(i, e));
				}
			});
		}
		#n(e, t) {
			try {
				let { response: n } = e, r = {
					pause() {},
					resume() {},
					abort(e) {
						this.aborted = !0, this.reason = e;
					},
					aborted: !1,
					paused: !1
				};
				t.onRequestStart(r), t.onResponseStart(r, n.statusCode, n.headers);
				let i = Buffer.from(n.body, `base64`);
				t.onResponseData(r, i), t.onResponseEnd(r, n.trailers);
			} catch (e) {
				t.onError?.(e);
			}
		}
		async loadSnapshots(e) {
			await this[u].loadSnapshots(e || this[p]), this[m] = !0, this[d] === `playback` && this.#r();
		}
		async saveSnapshots(e) {
			return this[u].saveSnapshots(e || this[p]);
		}
		#r() {
			for (let e of this[u].getSnapshots()) {
				let { request: t, responses: n, response: r } = e, i = new URL(t.url), a = this.get(i.origin), o = n ? n[0] : r;
				o && a.intercept({
					path: i.pathname + i.search,
					method: t.method,
					headers: t.headers,
					body: t.body
				}).reply(o.statusCode, o.body, {
					headers: o.headers,
					trailers: o.trailers
				}).persist();
			}
		}
		getRecorder() {
			return this[u];
		}
		getMode() {
			return this[d];
		}
		clearSnapshots() {
			this[u].clear();
		}
		resetCallCounts() {
			this[u].resetCallCounts();
		}
		deleteSnapshot(e) {
			return this[u].deleteSnapshot(e);
		}
		getSnapshotInfo(e) {
			return this[u].getSnapshotInfo(e);
		}
		replaceSnapshots(e) {
			this[u].replaceSnapshots(e);
		}
		async close() {
			await this[u].close(), await this[h]?.close(), await super.close();
		}
	};
})), it = /* @__PURE__ */ c$2(((e, t) => {
	let n = Symbol.for(`undici.globalDispatcher.2`), r = Symbol.for(`undici.globalDispatcher.1`), { InvalidArgumentError: i } = a(), o = V();
	function s(e) {
		if (!e || typeof e.dispatch != `function`) throw new i(`Argument agent must implement Agent`);
		Object.defineProperty(globalThis, n, {
			value: e,
			writable: !0,
			enumerable: !1,
			configurable: !1
		}), Object.defineProperty(globalThis, r, {
			value: e,
			writable: !0,
			enumerable: !1,
			configurable: !1
		});
	}
	function c() {
		return globalThis[r];
	}
	c() === void 0 && s(new o()), t.exports = {
		setGlobalDispatcher: s,
		getGlobalDispatcher: c,
		installedExports: [
			`fetch`,
			`Headers`,
			`Response`,
			`Request`,
			`FormData`,
			`WebSocket`,
			`CloseEvent`,
			`ErrorEvent`,
			`MessageEvent`,
			`EventSource`
		]
	};
})), at = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), i = f();
	t.exports = class {
		#e;
		#t = !1;
		#n = !1;
		#r = !1;
		constructor(e) {
			if (typeof e != `object` || !e) throw TypeError(`handler must be an object`);
			this.#e = i.wrap(e);
		}
		onRequestStart(...e) {
			this.#e.onRequestStart?.(...e);
		}
		onRequestUpgrade(...e) {
			return r(!this.#t), r(!this.#n), this.#e.onRequestUpgrade?.(...e);
		}
		onResponseStart(...e) {
			return r(!this.#t), r(!this.#n), r(!this.#r), this.#r = !0, this.#e.onResponseStart?.(...e);
		}
		onResponseData(...e) {
			return r(!this.#t), r(!this.#n), this.#e.onResponseData?.(...e);
		}
		onResponseEnd(...e) {
			return r(!this.#t), r(!this.#n), this.#t = !0, this.#e.onResponseEnd?.(...e);
		}
		onResponseError(...e) {
			return this.#n = !0, this.#e.onResponseError?.(...e);
		}
		onBodySent() {}
	};
})), ot = /* @__PURE__ */ c$2(((e, t) => {
	let i = c(), { kBodyUsed: o, kRedirectCacheControl: s } = r(), l = (/* @__PURE__ */ n())(`node:assert`), { InvalidArgumentError: u } = a(), d = (/* @__PURE__ */ n())(`node:events`), f = [
		300,
		301,
		302,
		303,
		307,
		308
	], p = Symbol(`body`), m = () => {};
	var h = class {
		constructor(e) {
			this[p] = e, this[o] = !1;
		}
		async *[Symbol.asyncIterator]() {
			l(!this[o], `disturbed`), this[o] = !0, yield* this[p];
		}
	};
	function g(e, t, n) {
		if (e.length === 4) return i.headerNameToString(e) === `host`;
		if (t && i.headerNameToString(e).startsWith(`content-`)) return !0;
		if (n && (e.length === 13 || e.length === 6 || e.length === 19)) {
			let t = i.headerNameToString(e);
			return t === `authorization` || t === `cookie` || t === `proxy-authorization`;
		}
		return !1;
	}
	t.exports = class e {
		static buildDispatch(t, n) {
			if (n != null && (!Number.isInteger(n) || n < 0)) throw new u(`maxRedirections must be a positive number`);
			let r = t.dispatch.bind(t);
			return (t, i) => r(t, new e(r, n, t, i));
		}
		constructor(e, t, n, r) {
			if (t != null && (!Number.isInteger(t) || t < 0)) throw new u(`maxRedirections must be a positive number`);
			this.dispatch = e, this.location = null;
			let { maxRedirections: a, ...c } = n;
			this.opts = c, this.maxRedirections = t, this.handler = r, this.history = [], Object.defineProperty(this.history, s, {
				value: [],
				enumerable: !1
			}), i.isStream(this.opts.body) ? (i.bodyLength(this.opts.body) === 0 && this.opts.body.on(`data`, function() {
				l(!1);
			}), typeof this.opts.body.readableDidRead != `boolean` && (this.opts.body[o] = !1, d.prototype.on.call(this.opts.body, `data`, function() {
				this[o] = !0;
			}))) : (this.opts.body && typeof this.opts.body.pipeTo == `function` || this.opts.body && typeof this.opts.body != `string` && !ArrayBuffer.isView(this.opts.body) && i.isIterable(this.opts.body) && !i.isFormDataLike(this.opts.body)) && (this.opts.body = new h(this.opts.body));
		}
		onRequestStart(e, t) {
			this.handler.onRequestStart?.(e, {
				...t,
				history: this.history
			});
		}
		onRequestUpgrade(e, t, n, r) {
			this.handler.onRequestUpgrade?.(e, t, n, r);
		}
		onResponseStart(e, t, n, r) {
			if (this.opts.throwOnMaxRedirect && this.history.length >= this.maxRedirections) throw Error(`max redirects`);
			(t === 301 || t === 302) && this.opts.method === `POST` && (this.opts.method = `GET`, i.isStream(this.opts.body) && i.destroy(this.opts.body.on(`error`, m)), this.opts.body = null), t === 303 && this.opts.method !== `HEAD` && (this.opts.method = `GET`, i.isStream(this.opts.body) && i.destroy(this.opts.body.on(`error`, m)), this.opts.body = null), this.location = this.history.length >= this.maxRedirections || i.isDisturbed(this.opts.body) || f.indexOf(t) === -1 ? null : n.location;
			let a = this.opts.origin ? function(e, t) {
				let n = new URL(e);
				return typeof t == `string` && t[0] === `/` ? new URL(`${n.origin}${t}`) : new URL(t, n);
			}(this.opts.origin, this.opts.path) : void 0;
			if (a && this.history.push(a), !this.location) {
				this.handler.onResponseStart?.(e, t, n, r);
				return;
			}
			this.history[s].push({
				statusCode: t,
				headers: { ...n },
				receivedAt: Date.now()
			});
			let { origin: o, pathname: c, search: d } = i.parseURL(new URL(this.location, a)), p = d ? `${c}${d}` : c, h = `${o}${p}`;
			for (let e of this.history) if (e.toString() === h) throw new u(`Redirect loop detected. Cannot redirect to ${o}. This typically happens when using a Client or Pool with cross-origin redirects. Use an Agent for cross-origin redirects.`);
			let _ = !this.opts.origin || new URL(this.opts.origin).origin !== o;
			this.opts.headers = function(e, t, n) {
				let r = [];
				if (Array.isArray(e)) {
					if (e.length > 0 && Array.isArray(e[0])) for (let [i, a] of e) g(i, t, n) || r.push(i, a);
					else for (let i = 0; i < e.length; i += 2) g(e[i], t, n) || r.push(e[i], e[i + 1]);
				} else if (e && typeof e == `object`) {
					let a = i.hasSafeIterator(e) ? e : Object.entries(e);
					for (let [e, i] of a) g(e, t, n) || r.push(e, i);
				} else l(e == null, `headers must be an object or an array`);
				return r;
			}(this.opts.headers, t === 303, _), this.opts.path = p, _ && this.opts.servername != null && (this.opts.servername = null), this.opts.origin = o, this.opts.query = null;
		}
		onResponseData(e, t) {
			this.location || this.handler.onResponseData?.(e, t);
		}
		onResponseEnd(e, t) {
			this.location ? this.dispatch(this.opts, this) : this.handler.onResponseEnd(e, t);
		}
		onResponseError(e, t) {
			this.handler.onResponseError?.(e, t);
		}
	};
})), st = /* @__PURE__ */ c$2(((e, t) => {
	let n = ot(), { kInterceptorKind: i } = r();
	t.exports = function({ maxRedirections: e } = {}) {
		let t = (t) => function(r, i) {
			let { maxRedirections: a = e, ...o } = r;
			if (a == null || a === 0) return t(r, i);
			let s = { ...o };
			return t(s, new n(t, a, s, i));
		};
		return t[i] = `redirect`, t;
	};
})), ct = /* @__PURE__ */ c$2(((e, t) => {
	let n = at(), { ResponseError: r } = a();
	var i = class extends n {
		#e;
		#t;
		#n;
		#r;
		#i;
		constructor(e, { handler: t }) {
			super(t);
		}
		#a(e) {
			return (this.#t ?? ``).indexOf(e) === 0;
		}
		onRequestStart(e, t) {
			return this.#e = 0, this.#t = null, this.#n = null, this.#r = null, this.#i = ``, super.onRequestStart(e, t);
		}
		onResponseStart(e, t, n, r) {
			if (this.#e = t, this.#r = n, this.#t = n[`content-type`], this.#e < 400) return super.onResponseStart(e, t, n, r);
			(this.#a(`application/json`) || this.#a(`text/plain`)) && (this.#n = new TextDecoder(`utf-8`));
		}
		onResponseData(e, t) {
			if (this.#e < 400) return super.onResponseData(e, t);
			this.#i += this.#n?.decode(t, { stream: !0 }) ?? ``;
		}
		onResponseEnd(e, t) {
			if (this.#e >= 400) {
				if (this.#i += this.#n?.decode(void 0, { stream: !1 }) ?? ``, this.#a(`application/json`)) try {
					this.#i = JSON.parse(this.#i);
				} catch {}
				let t, n = Error.stackTraceLimit;
				Error.stackTraceLimit = 0;
				try {
					t = new r(`Response Error`, this.#e, {
						body: this.#i,
						headers: this.#r
					});
				} finally {
					Error.stackTraceLimit = n;
				}
				super.onResponseError(e, t);
			} else super.onResponseEnd(e, t);
		}
		onResponseError(e, t) {
			super.onResponseError(e, t);
		}
	};
	t.exports = () => (e) => function(t, n) {
		return e(t, new i(t, { handler: n }));
	};
})), lt = /* @__PURE__ */ c$2(((e, t) => {
	let n = K$1();
	t.exports = (e) => (t) => function(r, i) {
		return t(r, new n({
			...r,
			retryOptions: {
				...e,
				...r.retryOptions
			}
		}, {
			handler: i,
			dispatch: t
		}));
	};
})), ut = /* @__PURE__ */ c$2(((e, t) => {
	let { InvalidArgumentError: n, RequestAbortedError: r } = a(), i = at();
	var o = class extends i {
		#e = 1048576;
		#t = !1;
		#n = 0;
		aborted = !1;
		reason = !1;
		constructor({ maxSize: e, signal: t }, r) {
			if (e != null && (!Number.isFinite(e) || e < 1)) throw new n(`maxSize must be a number greater than 0`);
			super(r), this.#e = e ?? this.#e;
		}
		#r(e) {
			this.aborted = !0, this.reason = e;
		}
		onRequestStart(e, t) {
			return e.abort = this.#r.bind(this), super.onRequestStart(e, t);
		}
		onResponseStart(e, t, n, i) {
			let a = n[`content-length`];
			if (a != null && a > this.#e) throw new r(`Response size (${a}) larger than maxSize (${this.#e})`);
			return this.aborted === !0 || super.onResponseStart(e, t, n, i);
		}
		onResponseError(e, t) {
			super.onResponseError(e, this.aborted === !0 ? this.reason ?? t ?? new r() : t);
		}
		onResponseData(e, t) {
			if (this.#n += t.length, this.#n > this.#e) throw new r(`Response size (${this.#n}) larger than maxSize (${this.#e})`);
			return this.#n === this.#e && (this.#t = !0), !0;
		}
		onResponseEnd(e, t) {
			this.aborted === !0 ? super.onResponseError(e, this.reason ?? new r()) : super.onResponseEnd(e, this.#t ? {} : t);
		}
	};
	t.exports = function({ maxSize: e } = { maxSize: 1048576 }) {
		return (t) => function(n, r) {
			let { dumpMaxSize: i = e } = n;
			return t(n, new o({
				maxSize: i,
				signal: n.signal
			}, r));
		};
	};
})), dt = /* @__PURE__ */ c$2(((e, t) => {
	let { isIP: r } = (/* @__PURE__ */ n())(`node:net`), { lookup: i } = (/* @__PURE__ */ n())(`node:dns`), o = at(), { InvalidArgumentError: s, InformationalError: c } = a(), l = 2 ** 31 - 1;
	function u(e) {
		return typeof e == `string` && e.toLowerCase() === `host`;
	}
	function d(e, t) {
		let n = function(e) {
			if (e == null) return null;
			if (Array.isArray(e)) {
				if (e.length === 0 || !Array.isArray(e[0])) return e;
				let t = [];
				for (let n of e) Array.isArray(n) && n.length === 2 ? t.push(n[0], n[1]) : t.push(n);
				return t;
			}
			if (typeof e == `object` && function(e) {
				let t = Object.getPrototypeOf(e);
				return Object.prototype.hasOwnProperty.call(e, Symbol.iterator) || t != null && t !== Object.prototype && typeof e[Symbol.iterator] == `function`;
			}(e)) {
				let t = [];
				for (let n of e) Array.isArray(n) && n.length === 2 ? t.push(n[0], n[1]) : t.push(n);
				return t;
			}
			return e;
		}(t);
		return function(e) {
			if (e == null) return !1;
			if (Array.isArray(e)) {
				if (e.length === 0) return !1;
				for (let t = 0; t < e.length; t += 2) if (u(e[t])) return !0;
				return !1;
			}
			if (typeof e == `object`) {
				for (let t in e) if (u(t)) return !0;
			}
			return !1;
		}(n) ? n : Array.isArray(n) ? [
			`host`,
			e,
			...n
		] : n && typeof n == `object` ? {
			host: e,
			...n
		} : { host: e };
	}
	var f = class {
		#e = 0;
		#t = /* @__PURE__ */ new Map();
		constructor(e) {
			this.#e = e.maxItems;
		}
		get size() {
			return this.#t.size;
		}
		get(e) {
			return this.#t.get(e) ?? null;
		}
		set(e, t) {
			this.#t.set(e, t);
		}
		delete(e) {
			this.#t.delete(e);
		}
		full() {
			return this.size >= this.#e;
		}
	}, p = class {
		#e = 0;
		#t = 0;
		dualStack = !0;
		affinity = null;
		lookup = null;
		pick = null;
		storage = null;
		constructor(e) {
			this.#e = e.maxTTL, this.#t = e.maxItems, this.dualStack = e.dualStack, this.affinity = e.affinity, this.lookup = e.lookup ?? this.#n, this.pick = e.pick ?? this.#r, this.storage = e.storage ?? new f(e);
		}
		runLookup(e, t, n) {
			let r = this.storage.get(e.hostname);
			if (r == null && this.storage.full()) {
				n(null, e);
				return;
			}
			let i = {
				affinity: this.affinity,
				dualStack: this.dualStack,
				lookup: this.lookup,
				pick: this.pick,
				...t.dns,
				maxTTL: this.#e,
				maxItems: this.#t
			};
			if (r == null) this.lookup(e, i, (t, r) => {
				if (t || r == null || r.length === 0) {
					n(t ?? new c(`No DNS entries found`));
					return;
				}
				this.setRecords(e, r);
				let a = this.storage.get(e.hostname), o = this.pick(e, a, i.affinity), s;
				s = typeof o.port == `number` ? `:${o.port}` : e.port === `` ? `` : `:${e.port}`, n(null, new URL(`${e.protocol}//${o.family === 6 ? `[${o.address}]` : o.address}${s}`));
			});
			else {
				let a = this.pick(e, r, i.affinity), o;
				if (a == null) {
					this.storage.delete(e.hostname), this.runLookup(e, t, n);
					return;
				}
				o = typeof a.port == `number` ? `:${a.port}` : e.port === `` ? `` : `:${e.port}`, n(null, new URL(`${e.protocol}//${a.family === 6 ? `[${a.address}]` : a.address}${o}`));
			}
		}
		#n(e, t, n) {
			i(e.hostname, {
				all: !0,
				family: this.dualStack === !1 ? this.affinity : 0,
				order: `ipv4first`
			}, (e, t) => {
				if (e) return n(e);
				let r = /* @__PURE__ */ new Map();
				for (let e of t) r.set(`${e.address}:${e.family}`, e);
				n(null, r.values());
			});
		}
		#r(e, t, n) {
			let r = null, { records: i, offset: a } = t, o;
			if (this.dualStack ? (n ?? (a == null || a === l ? (t.offset = 0, n = 4) : (t.offset++, n = (t.offset & 1) == 1 ? 6 : 4)), o = i[n] != null && i[n].ips.length > 0 ? i[n] : i[n === 4 ? 6 : 4]) : o = i[n], o == null || o.ips.length === 0) return r;
			o.offset == null || o.offset === l ? o.offset = 0 : o.offset++;
			let s = o.offset % o.ips.length;
			return (r = o.ips[s] ?? null) == null ? r : Date.now() - r.timestamp > r.ttl ? (o.ips.splice(s, 1), this.pick(e, t, n)) : r;
		}
		pickFamily(e, t) {
			let n = this.storage.get(e.hostname)?.records;
			if (!n) return null;
			let r = n[t];
			if (!r) return null;
			r.offset == null || r.offset === l ? r.offset = 0 : r.offset++;
			let i = r.offset % r.ips.length, a = r.ips[i] ?? null;
			return a == null || Date.now() - a.timestamp > a.ttl && r.ips.splice(i, 1), a;
		}
		setRecords(e, t) {
			let n = Date.now(), r = { records: {
				4: null,
				6: null
			} }, i = this.#e;
			for (let e of t) {
				e.timestamp = n, typeof e.ttl == `number` ? (e.ttl = Math.min(e.ttl, this.#e), i = Math.min(i, e.ttl)) : e.ttl = this.#e;
				let t = r.records[e.family] ?? { ips: [] };
				t.ips.push(e), r.records[e.family] = t;
			}
			this.storage.set(e.hostname, r, { ttl: i });
		}
		deleteRecords(e) {
			this.storage.delete(e.hostname);
		}
		getHandler(e, t) {
			return new m(this, e, t);
		}
	}, m = class extends o {
		#e = null;
		#t = null;
		#n = null;
		#r = null;
		#i = null;
		#a = !0;
		constructor(e, { origin: t, handler: n, dispatch: r, newOrigin: i }, a) {
			super(n), this.#r = t, this.#i = i, this.#t = { ...a }, this.#e = e, this.#n = r;
		}
		onResponseError(e, t) {
			switch (t.code) {
				case `ETIMEDOUT`:
				case `ECONNREFUSED`:
					if (this.#e.dualStack) {
						if (!this.#a) {
							super.onResponseError(e, t);
							return;
						}
						this.#a = !1;
						let n = this.#i.hostname[0] === `[` ? 4 : 6, r = this.#e.pickFamily(this.#r, n), i;
						if (r == null) {
							super.onResponseError(e, t);
							return;
						}
						i = typeof r.port == `number` ? `:${r.port}` : this.#r.port === `` ? `` : `:${this.#r.port}`;
						let a = {
							...this.#t,
							origin: `${this.#r.protocol}//${r.family === 6 ? `[${r.address}]` : r.address}${i}`,
							headers: d(this.#r.host, this.#t.headers)
						};
						this.#n(a, this);
						return;
					}
					super.onResponseError(e, t);
					break;
				case `ENOTFOUND`:
					this.#e.deleteRecords(this.#r), super.onResponseError(e, t);
					break;
				default: super.onResponseError(e, t);
			}
		}
	};
	t.exports = (e) => {
		if (e?.maxTTL != null && (typeof e?.maxTTL != `number` || e?.maxTTL < 0)) throw new s(`Invalid maxTTL. Must be a positive number`);
		if (e?.maxItems != null && (typeof e?.maxItems != `number` || e?.maxItems < 1)) throw new s(`Invalid maxItems. Must be a positive number and greater than zero`);
		if (e?.affinity != null && e?.affinity !== 4 && e?.affinity !== 6) throw new s(`Invalid affinity. Must be either 4 or 6`);
		if (e?.dualStack != null && typeof e?.dualStack != `boolean`) throw new s(`Invalid dualStack. Must be a boolean`);
		if (e?.lookup != null && typeof e?.lookup != `function`) throw new s(`Invalid lookup. Must be a function`);
		if (e?.pick != null && typeof e?.pick != `function`) throw new s(`Invalid pick. Must be a function`);
		if (e?.storage != null && (typeof e?.storage?.get != `function` || typeof e?.storage?.set != `function` || typeof e?.storage?.full != `function` || typeof e?.storage?.delete != `function`)) throw new s(`Invalid storage. Must be a object with methods: { get, set, full, delete }`);
		let t = e?.dualStack ?? !0, n;
		n = t ? e?.affinity ?? null : e?.affinity ?? 4;
		let i = new p({
			maxTTL: e?.maxTTL ?? 1e4,
			lookup: e?.lookup ?? null,
			pick: e?.pick ?? null,
			dualStack: t,
			affinity: n,
			maxItems: e?.maxItems ?? 1 / 0,
			storage: e?.storage
		});
		return (e) => function(t, n) {
			let a = t.origin.constructor === URL ? t.origin : new URL(t.origin);
			return r(a.hostname) === 0 ? (i.runLookup(a, t, (r, o) => {
				if (r) return n.onResponseError(null, r);
				e({
					...t,
					servername: a.hostname,
					origin: o.origin,
					headers: d(a.host, t.headers)
				}, i.getHandler({
					origin: a,
					dispatch: e,
					handler: n,
					newOrigin: o
				}, t));
			}), !0) : e(t, n);
		};
	};
})), en = /* @__PURE__ */ c$2(((e, t) => {
	let { safeHTTPMethods: n, pathHasQueryOrFragment: r, hasSafeIterator: i, isValidHTTPToken: a } = c(), { serializePathWithQuery: o } = c(), s = [
		`no-store`,
		`private`,
		`no-cache`
	], l = Symbol(`invalid cache-control directives`);
	function u(e) {
		return e === 32 || e === 9;
	}
	function d(e) {
		let t = 0, n = e.length;
		for (; t < n && u(e.charCodeAt(t));) t++;
		for (; n > t && u(e.charCodeAt(n - 1));) n--;
		return t === 0 && n === e.length ? e : e.substring(t, n);
	}
	function f(e, t) {
		for (let n = 0; n < e.length; n++) if (e[n] === t) return !0;
		return !1;
	}
	function p(e) {
		let t = 0;
		for (; t < e.length && u(e.charCodeAt(t));) t++;
		return t === 0 ? e : e.substring(t);
	}
	function m(e) {
		let t = e.length;
		for (; t > 0 && u(e.charCodeAt(t - 1));) t--;
		return t === e.length ? e : e.substring(0, t);
	}
	function h(e, t) {
		let n = !1;
		for (let r = t; r < e.length; r++) if (n) n = !1;
		else if (e[r] === `\\`) n = !0;
		else if (e[r] === `"`) return r;
		return -1;
	}
	function g(e, t) {
		let n = e[l];
		n === void 0 && (n = /* @__PURE__ */ new Set(), Object.defineProperty(e, l, { value: n })), n.add(t);
	}
	function _(e) {
		for (let t of s) if (e.startsWith(t) && e.length > t.length && !a(e[t.length])) return t;
		let t = ``, n = !1;
		for (let r = 0; r < e.length; r++) a(e[r]) ? t += e[r] : n = !0;
		if (n && f(s, t)) return t;
	}
	function v(e, t, n) {
		let r = t.toLowerCase(), i = e[r], a = Array.isArray(n) ? n : [n];
		i === void 0 ? e[r] = Array.isArray(n) ? n.slice() : n : Array.isArray(i) ? i.push(...a) : e[r] = [i, ...a];
	}
	function y(e) {
		let t = Array.isArray(e) ? e : [e], n = [];
		for (let e = 0; e < t.length; e++) {
			let r = t[e].split(`,`);
			for (let e = 0; e < r.length; e++) n.push(r[e]);
		}
		return n;
	}
	function b(e) {
		let t = y(e);
		for (let e = 0; e < t.length; e++) if (d(t[e]).indexOf(`*`) !== -1) return !0;
		return !1;
	}
	function x(e, t) {
		if (b(e)) return t;
		let n = {}, r = y(e);
		for (let e of r) {
			let r = d(e).toLowerCase();
			if (r.length === 0) continue;
			if (!a(r)) return;
			let i = t[r];
			n[r] = Array.isArray(i) ? i.slice() : i ?? null;
		}
		return n;
	}
	function S(e, t) {
		if (!t) return !1;
		for (let n in t) if (e.vary == null || !Object.hasOwn(e.vary, n)) return !0;
		return !1;
	}
	function C(e) {
		return e.length <= 2 ? !1 : e[0] === `"` && e[e.length - 1] === `"` ? !(e[1] === `"` || e.startsWith(`"W/`)) : e.startsWith(`W/"`) && e[e.length - 1] === `"` ? e.length !== 4 : !1;
	}
	t.exports = {
		makeCacheKey: function(e) {
			if (!e.origin) throw Error(`opts.origin is undefined`);
			let t = e.path || `/`;
			return e.query && !r(t) && (t = o(t, e.query)), {
				origin: e.origin.toString(),
				method: e.method,
				path: t,
				headers: e.headers
			};
		},
		normalizeHeaders: function(e) {
			let t;
			if (e.headers == null) t = {};
			else if (typeof e.headers == `object`) {
				if (t = {}, i(e.headers)) {
					if (Array.isArray(e.headers)) {
						if (Array.isArray(e.headers[0])) for (let n of e.headers) {
							if (!Array.isArray(n)) throw Error(`opts.headers is not a valid header map`);
							let [e, r] = n;
							if (typeof e != `string` || typeof r != `string`) throw Error(`opts.headers is not a valid header map`);
							v(t, e, r);
						}
						else {
							if (e.headers.length % 2 != 0) throw Error(`opts.headers is not a valid header map`);
							for (let n = 0; n < e.headers.length; n += 2) {
								let r = e.headers[n], i = e.headers[n + 1];
								if (typeof r != `string` || typeof i != `string` && !Array.isArray(i)) throw Error(`opts.headers is not a valid header map`);
								typeof i == `string` ? v(t, r, i) : v(t, r, i.map((e) => typeof e == `string` ? e : e.toString(`latin1`)));
							}
						}
					} else for (let n of e.headers) {
						if (!Array.isArray(n)) throw Error(`opts.headers is not a valid header map`);
						let [e, r] = n;
						if (typeof e != `string` || typeof r != `string`) throw Error(`opts.headers is not a valid header map`);
						v(t, e, r);
					}
				} else for (let n of Object.keys(e.headers)) v(t, n, e.headers[n]);
			} else throw Error(`opts.headers is not an object`);
			return t;
		},
		assertCacheKey: function(e) {
			if (typeof e != `object`) throw TypeError(`expected key to be object, got ${typeof e}`);
			for (let t of [
				`origin`,
				`method`,
				`path`
			]) if (typeof e[t] != `string`) throw TypeError(`expected key.${t} to be string, got ${typeof e[t]}`);
			if (e.headers !== void 0 && typeof e.headers != `object`) throw TypeError(`expected headers to be object, got ${typeof e}`);
		},
		assertCacheValue: function(e) {
			if (typeof e != `object`) throw TypeError(`expected value to be object, got ${typeof e}`);
			for (let t of [
				`statusCode`,
				`cachedAt`,
				`staleAt`,
				`deleteAt`
			]) if (typeof e[t] != `number`) throw TypeError(`expected value.${t} to be number, got ${typeof e[t]}`);
			if (typeof e.statusMessage != `string`) throw TypeError(`expected value.statusMessage to be string, got ${typeof e.statusMessage}`);
			if (e.headers != null && typeof e.headers != `object`) throw TypeError(`expected value.rawHeaders to be object, got ${typeof e.headers}`);
			if (e.vary !== void 0 && typeof e.vary != `object`) throw TypeError(`expected value.vary to be object, got ${typeof e.vary}`);
			if (e.etag !== void 0 && typeof e.etag != `string`) throw TypeError(`expected value.etag to be string, got ${typeof e.etag}`);
		},
		createBodyChunkCoalescer: function(e) {
			let t = [], n = 0, r = () => {
				t.length === 1 ? e.push(t[0]) : t.length > 1 && e.push(Buffer.concat(t, n)), t = [], n = 0;
			};
			return {
				push: (i) => {
					i.byteLength >= 65536 ? (r(), e.push(i)) : (t.push(i), ((n += i.byteLength) >= 65536 || t.length >= 1024) && r());
				},
				flush: r
			};
		},
		parseCacheControlHeader: function(e) {
			let t = {}, n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = function(e) {
				let t = [], n = 0, r = -1, i = !1, a = !1;
				for (let o = 0; o < e.length; o++) i ? a ? a = !1 : e[o] === `\\` ? a = !0 : e[o] === `"` && (i = !1, r = -1) : e[o] === `"` ? (i = !0, r = o) : e[o] === `,` && (t.push({
					value: e.substring(n, o),
					fromMalformedQuote: !1
				}), n = o + 1);
				if (!i) return t.push({
					value: e.substring(n),
					fromMalformedQuote: !1
				}), t;
				let o = e.substring(n), s = r - n, c = 0;
				for (let e = 0; e < o.length; e++) o[e] === `,` && (t.push({
					value: o.substring(c, e),
					fromMalformedQuote: c > s
				}), c = e + 1);
				return t.push({
					value: o.substring(c),
					fromMalformedQuote: c > s
				}), t;
			}(Array.isArray(e) ? e.join(`,`) : e);
			for (let e = 0; e < i.length; e++) {
				let o = i[e], s = o.value.toLowerCase(), c = o.fromMalformedQuote, l = s.indexOf(`=`), u, f, v = !1, y = !1;
				if (l !== -1) {
					let e = s.substring(0, l), t = s.substring(l + 1);
					v = m(e) !== e, y = p(t) !== t, u = d(e), f = p(t);
				} else u = d(s);
				let b = _(u);
				if (b !== void 0) t[b] = !0;
				else switch (u) {
					case `min-fresh`:
					case `max-stale`:
					case `max-age`:
					case `s-maxage`:
					case `stale-while-revalidate`:
					case `stale-if-error`: {
						if (c || n.has(u)) continue;
						if (f === void 0 || v || y || (f.length >= 2 && f[0] === `"` && f[f.length - 1] === `"` && (f = f.substring(1, f.length - 1)), !/^[0-9]+$/.test(f))) {
							delete t[u], n.add(u), g(t, u);
							continue;
						}
						let e = Math.min(parseInt(f, 10), 0x7fffffff);
						u === `min-fresh` ? (!(u in t) || t[u] < e) && (t[u] = e) : (!(u in t) || t[u] > e) && (t[u] = e);
						break;
					}
					case `private`:
					case `no-cache`:
						if (c || f !== void 0 && f.length === 0) {
							t[u] = !0;
							break;
						}
						if (f) {
							if (f[0] === `"`) {
								f = m(f);
								let n = ``, r = e, o = !1, s = h(f, 1);
								if (s !== -1) n = f.substring(1, s), o = !0;
								else {
									let t = [f.substring(1)];
									for (let n = e + 1; n < i.length; n++) {
										let e = d(i[n].value), a = h(e, 0);
										if (r = n, a !== -1) {
											t.push(e.substring(0, a)), o = !0;
											break;
										}
										t.push(e);
									}
									n = t.join(`,`);
								}
								if (!o) {
									t[u] = !0;
									break;
								}
								e = r;
								let c = n.split(`,`), l = !0;
								for (let e = 0; e < c.length; e++) c[e] = d(c[e]), a(c[e]) || (l = !1);
								if (!l) t[u] = !0;
								else if (t[u] !== !0) {
									if (u in t) for (let e = 0; e < c.length; e++) t[u].push(c[e]);
									else t[u] = c;
								}
							} else {
								let e = d(f);
								a(e) ? t[u] !== !0 && (u in t ? t[u].push(e) : t[u] = [e]) : t[u] = !0;
							}
							break;
						}
					case `public`:
					case `must-revalidate`:
					case `proxy-revalidate`:
					case `immutable`:
					case `no-transform`:
					case `must-understand`:
					case `only-if-cached`:
						if (c || r.has(u)) continue;
						if (f !== void 0) {
							delete t[u], r.add(u);
							continue;
						}
						t[u] = !0;
						break;
					case `no-store`: t[u] = !0;
				}
			}
			return t;
		},
		hasInvalidCacheControlDirective: function(e, t) {
			return e[l]?.has(t) === !0;
		},
		parseVaryHeader: x,
		hasVaryStar: b,
		revalidationResponseAddsVary: S,
		revalidationResponseChangesVary: function(e, t) {
			if (!t) return !1;
			if (S(e, t)) return !0;
			for (let n in e.vary) if (!Object.hasOwn(t, n)) return !0;
			return !1;
		},
		revalidationTargetMatchesCacheKey: function(e, t) {
			if (!Array.isArray(t) || t.length === 0) return !0;
			try {
				let n = new URL(e.path, e.origin), r = t[t.length - 1];
				return r.origin === n.origin && r.pathname === n.pathname && r.search === n.search;
			} catch {
				return !1;
			}
		},
		isInvalidOrWildcardVaryHeader: function(e) {
			return b(e) || x(e, {}) === void 0;
		},
		isEtagUsable: C,
		revalidationEtagMatchesCachedValue: function(e, t) {
			if (!Object.hasOwn(t ?? {}, `etag`)) return !0;
			let n = t.etag, r = e.etag;
			if (typeof n != `string` || typeof r != `string` || !C(n) || !C(r)) return !1;
			if (!n.startsWith(`W/`)) return n === r;
			let i = r.startsWith(`W/`) ? r.slice(2) : r;
			return n.slice(2) === i;
		},
		assertCacheMethods: function(e, t = `CacheMethods`) {
			if (!Array.isArray(e)) throw TypeError(`expected type of ${t} needs to be an array, got ${e === null ? `null` : typeof e}`);
			if (e.length === 0) throw TypeError(`${t} needs to have at least one method`);
			for (let r of e) if (!f(n, r)) throw TypeError(`element of ${t}-array needs to be one of following values: ${n.join(`, `)}, got ${r}`);
		},
		assertCacheStore: function(e, t = `CacheStore`) {
			if (typeof e != `object` || !e) throw TypeError(`expected type of ${t} to be a CacheStore, got ${e === null ? `null` : typeof e}`);
			for (let n of [
				`get`,
				`createWriteStream`,
				`delete`
			]) if (typeof e[n] != `function`) throw TypeError(`${t} needs to have a \`${n}()\` function`);
		},
		makeDeduplicationKey: function(e, t) {
			let n = {};
			if (e.headers) {
				let r = Object.keys(e.headers).sort();
				for (let i of r) t?.has(i.toLowerCase()) || (n[i] = e.headers[i]);
			}
			return JSON.stringify([
				e.origin,
				e.method,
				e.path,
				n
			]);
		},
		trimOWS: d
	};
})), tn = /* @__PURE__ */ c$2(((e, t) => {
	function n(e, t, n, r, i, a, o) {
		let s = new Date(Date.UTC(e, t, n, r, i, a));
		return e >= 0 && e <= 99 && s.setUTCFullYear(e), s.getUTCFullYear() === e && s.getUTCMonth() === t && s.getUTCDate() === n && s.getUTCHours() === r && s.getUTCMinutes() === i && s.getUTCSeconds() === a && s.getUTCDay() === o ? s : void 0;
	}
	function r(e) {
		if (e.length !== 29 || e[4] !== ` ` || e[7] !== ` ` || e[11] !== ` ` || e[16] !== ` ` || e[19] !== `:` || e[22] !== `:` || e[25] !== ` ` || e[26] !== `G` || e[27] !== `M` || e[28] !== `T`) return;
		let t = -1;
		if (e[0] === `S` && e[1] === `u` && e[2] === `n`) t = 0;
		else if (e[0] === `M` && e[1] === `o` && e[2] === `n`) t = 1;
		else if (e[0] === `T` && e[1] === `u` && e[2] === `e`) t = 2;
		else if (e[0] === `W` && e[1] === `e` && e[2] === `d`) t = 3;
		else if (e[0] === `T` && e[1] === `h` && e[2] === `u`) t = 4;
		else if (e[0] === `F` && e[1] === `r` && e[2] === `i`) t = 5;
		else if (e[0] === `S` && e[1] === `a` && e[2] === `t`) t = 6;
		else return;
		let r = 0;
		if (e[5] === `0`) {
			let t = e.charCodeAt(6);
			if (t < 49 || t > 57) return;
			r = t - 48;
		} else {
			let t = e.charCodeAt(5);
			if (t < 49 || t > 51) return;
			let n = e.charCodeAt(6);
			if (n < 48 || n > 57) return;
			r = (t - 48) * 10 + (n - 48);
		}
		let i = -1;
		if (e[8] === `J` && e[9] === `a` && e[10] === `n`) i = 0;
		else if (e[8] === `F` && e[9] === `e` && e[10] === `b`) i = 1;
		else if (e[8] === `M` && e[9] === `a`) {
			if (e[10] === `r`) i = 2;
			else if (e[10] === `y`) i = 4;
			else return;
		} else if (e[8] === `J`) {
			if (e[9] === `a` && e[10] === `n`) i = 0;
			else if (e[9] === `u`) {
				if (e[10] === `n`) i = 5;
				else if (e[10] === `l`) i = 6;
				else return;
			} else return;
		} else if (e[8] === `A`) {
			if (e[9] === `p` && e[10] === `r`) i = 3;
			else if (e[9] === `u` && e[10] === `g`) i = 7;
			else return;
		} else if (e[8] === `S` && e[9] === `e` && e[10] === `p`) i = 8;
		else if (e[8] === `O` && e[9] === `c` && e[10] === `t`) i = 9;
		else if (e[8] === `N` && e[9] === `o` && e[10] === `v`) i = 10;
		else if (e[8] === `D` && e[9] === `e` && e[10] === `c`) i = 11;
		else return;
		let a = e.charCodeAt(12);
		if (a < 48 || a > 57) return;
		let o = e.charCodeAt(13);
		if (o < 48 || o > 57) return;
		let s = e.charCodeAt(14);
		if (s < 48 || s > 57) return;
		let c = e.charCodeAt(15);
		if (c < 48 || c > 57) return;
		let l = (a - 48) * 1e3 + (o - 48) * 100 + (s - 48) * 10 + (c - 48), u = 0;
		if (e[17] === `0`) {
			let t = e.charCodeAt(18);
			if (t < 48 || t > 57) return;
			u = t - 48;
		} else {
			let t = e.charCodeAt(17);
			if (t < 48 || t > 50) return;
			let n = e.charCodeAt(18);
			if (n < 48 || n > 57 || t === 50 && n > 51) return;
			u = (t - 48) * 10 + (n - 48);
		}
		let d = 0;
		if (e[20] === `0`) {
			let t = e.charCodeAt(21);
			if (t < 48 || t > 57) return;
			d = t - 48;
		} else {
			let t = e.charCodeAt(20);
			if (t < 48 || t > 53) return;
			let n = e.charCodeAt(21);
			if (n < 48 || n > 57) return;
			d = (t - 48) * 10 + (n - 48);
		}
		let f = 0;
		if (e[23] === `0`) {
			let t = e.charCodeAt(24);
			if (t < 48 || t > 57) return;
			f = t - 48;
		} else {
			let t = e.charCodeAt(23);
			if (t < 48 || t > 53) return;
			let n = e.charCodeAt(24);
			if (n < 48 || n > 57) return;
			f = (t - 48) * 10 + (n - 48);
		}
		return n(l, i, r, u, d, f, t);
	}
	function i(e) {
		if (e.length !== 24 || e[7] !== ` ` || e[10] !== ` ` || e[19] !== ` `) return;
		let t = -1;
		if (e[0] === `S` && e[1] === `u` && e[2] === `n`) t = 0;
		else if (e[0] === `M` && e[1] === `o` && e[2] === `n`) t = 1;
		else if (e[0] === `T` && e[1] === `u` && e[2] === `e`) t = 2;
		else if (e[0] === `W` && e[1] === `e` && e[2] === `d`) t = 3;
		else if (e[0] === `T` && e[1] === `h` && e[2] === `u`) t = 4;
		else if (e[0] === `F` && e[1] === `r` && e[2] === `i`) t = 5;
		else if (e[0] === `S` && e[1] === `a` && e[2] === `t`) t = 6;
		else return;
		let r = -1;
		if (e[4] === `J` && e[5] === `a` && e[6] === `n`) r = 0;
		else if (e[4] === `F` && e[5] === `e` && e[6] === `b`) r = 1;
		else if (e[4] === `M` && e[5] === `a`) {
			if (e[6] === `r`) r = 2;
			else if (e[6] === `y`) r = 4;
			else return;
		} else if (e[4] === `J`) {
			if (e[5] === `a` && e[6] === `n`) r = 0;
			else if (e[5] === `u`) {
				if (e[6] === `n`) r = 5;
				else if (e[6] === `l`) r = 6;
				else return;
			} else return;
		} else if (e[4] === `A`) {
			if (e[5] === `p` && e[6] === `r`) r = 3;
			else if (e[5] === `u` && e[6] === `g`) r = 7;
			else return;
		} else if (e[4] === `S` && e[5] === `e` && e[6] === `p`) r = 8;
		else if (e[4] === `O` && e[5] === `c` && e[6] === `t`) r = 9;
		else if (e[4] === `N` && e[5] === `o` && e[6] === `v`) r = 10;
		else if (e[4] === `D` && e[5] === `e` && e[6] === `c`) r = 11;
		else return;
		let i = 0;
		if (e[8] === ` `) {
			let t = e.charCodeAt(9);
			if (t < 49 || t > 57) return;
			i = t - 48;
		} else {
			let t = e.charCodeAt(8);
			if (t < 49 || t > 51) return;
			let n = e.charCodeAt(9);
			if (n < 48 || n > 57) return;
			i = (t - 48) * 10 + (n - 48);
		}
		let a = 0;
		if (e[11] === `0`) {
			let t = e.charCodeAt(12);
			if (t < 48 || t > 57) return;
			a = t - 48;
		} else {
			let t = e.charCodeAt(11);
			if (t < 48 || t > 50) return;
			let n = e.charCodeAt(12);
			if (n < 48 || n > 57 || t === 50 && n > 51) return;
			a = (t - 48) * 10 + (n - 48);
		}
		let o = 0;
		if (e[14] === `0`) {
			let t = e.charCodeAt(15);
			if (t < 48 || t > 57) return;
			o = t - 48;
		} else {
			let t = e.charCodeAt(14);
			if (t < 48 || t > 53) return;
			let n = e.charCodeAt(15);
			if (n < 48 || n > 57) return;
			o = (t - 48) * 10 + (n - 48);
		}
		let s = 0;
		if (e[17] === `0`) {
			let t = e.charCodeAt(18);
			if (t < 48 || t > 57) return;
			s = t - 48;
		} else {
			let t = e.charCodeAt(17);
			if (t < 48 || t > 53) return;
			let n = e.charCodeAt(18);
			if (n < 48 || n > 57) return;
			s = (t - 48) * 10 + (n - 48);
		}
		let c = e.charCodeAt(20);
		if (c < 48 || c > 57) return;
		let l = e.charCodeAt(21);
		if (l < 48 || l > 57) return;
		let u = e.charCodeAt(22);
		if (u < 48 || u > 57) return;
		let d = e.charCodeAt(23);
		if (!(d < 48 || d > 57)) return n((c - 48) * 1e3 + (l - 48) * 100 + (u - 48) * 10 + (d - 48), r, i, a, o, s, t);
	}
	function a(e) {
		let t = -1, r = -1;
		if (e[0] === `S`) e[1] === `u` && e[2] === `n` && e[3] === `d` && e[4] === `a` && e[5] === `y` ? (r = 0, t = 6) : e[1] === `a` && e[2] === `t` && e[3] === `u` && e[4] === `r` && e[5] === `d` && e[6] === `a` && e[7] === `y` && (r = 6, t = 8);
		else if (e[0] === `M` && e[1] === `o` && e[2] === `n` && e[3] === `d` && e[4] === `a` && e[5] === `y`) r = 1, t = 6;
		else if (e[0] === `T`) e[1] === `u` && e[2] === `e` && e[3] === `s` && e[4] === `d` && e[5] === `a` && e[6] === `y` ? (r = 2, t = 7) : e[1] === `h` && e[2] === `u` && e[3] === `r` && e[4] === `s` && e[5] === `d` && e[6] === `a` && e[7] === `y` && (r = 4, t = 8);
		else if (e[0] === `W` && e[1] === `e` && e[2] === `d` && e[3] === `n` && e[4] === `e` && e[5] === `s` && e[6] === `d` && e[7] === `a` && e[8] === `y`) r = 3, t = 9;
		else if (e[0] === `F` && e[1] === `r` && e[2] === `i` && e[3] === `d` && e[4] === `a` && e[5] === `y`) r = 5, t = 6;
		else return;
		if (e[t] !== `,` || e.length - t - 1 != 23 || e[t + 1] !== ` ` || e[t + 4] !== `-` || e[t + 8] !== `-` || e[t + 11] !== ` ` || e[t + 14] !== `:` || e[t + 17] !== `:` || e[t + 20] !== ` ` || e[t + 21] !== `G` || e[t + 22] !== `M` || e[t + 23] !== `T`) return;
		let i = 0;
		if (e[t + 2] === `0`) {
			let n = e.charCodeAt(t + 3);
			if (n < 49 || n > 57) return;
			i = n - 48;
		} else {
			let n = e.charCodeAt(t + 2);
			if (n < 49 || n > 51) return;
			let r = e.charCodeAt(t + 3);
			if (r < 48 || r > 57) return;
			i = (n - 48) * 10 + (r - 48);
		}
		let a = -1;
		if (e[t + 5] === `J` && e[t + 6] === `a` && e[t + 7] === `n`) a = 0;
		else if (e[t + 5] === `F` && e[t + 6] === `e` && e[t + 7] === `b`) a = 1;
		else if (e[t + 5] === `M` && e[t + 6] === `a` && e[t + 7] === `r`) a = 2;
		else if (e[t + 5] === `A` && e[t + 6] === `p` && e[t + 7] === `r`) a = 3;
		else if (e[t + 5] === `M` && e[t + 6] === `a` && e[t + 7] === `y`) a = 4;
		else if (e[t + 5] === `J` && e[t + 6] === `u` && e[t + 7] === `n`) a = 5;
		else if (e[t + 5] === `J` && e[t + 6] === `u` && e[t + 7] === `l`) a = 6;
		else if (e[t + 5] === `A` && e[t + 6] === `u` && e[t + 7] === `g`) a = 7;
		else if (e[t + 5] === `S` && e[t + 6] === `e` && e[t + 7] === `p`) a = 8;
		else if (e[t + 5] === `O` && e[t + 6] === `c` && e[t + 7] === `t`) a = 9;
		else if (e[t + 5] === `N` && e[t + 6] === `o` && e[t + 7] === `v`) a = 10;
		else if (e[t + 5] === `D` && e[t + 6] === `e` && e[t + 7] === `c`) a = 11;
		else return;
		let o = e.charCodeAt(t + 9);
		if (o < 48 || o > 57) return;
		let s = e.charCodeAt(t + 10);
		if (s < 48 || s > 57) return;
		let c = (o - 48) * 10 + (s - 48);
		c += c < 70 ? 2e3 : 1900;
		let l = 0;
		if (e[t + 12] === `0`) {
			let n = e.charCodeAt(t + 13);
			if (n < 48 || n > 57) return;
			l = n - 48;
		} else {
			let n = e.charCodeAt(t + 12);
			if (n < 48 || n > 50) return;
			let r = e.charCodeAt(t + 13);
			if (r < 48 || r > 57 || n === 50 && r > 51) return;
			l = (n - 48) * 10 + (r - 48);
		}
		let u = 0;
		if (e[t + 15] === `0`) {
			let n = e.charCodeAt(t + 16);
			if (n < 48 || n > 57) return;
			u = n - 48;
		} else {
			let n = e.charCodeAt(t + 15);
			if (n < 48 || n > 53) return;
			let r = e.charCodeAt(t + 16);
			if (r < 48 || r > 57) return;
			u = (n - 48) * 10 + (r - 48);
		}
		let d = 0;
		if (e[t + 18] === `0`) {
			let n = e.charCodeAt(t + 19);
			if (n < 48 || n > 57) return;
			d = n - 48;
		} else {
			let n = e.charCodeAt(t + 18);
			if (n < 48 || n > 53) return;
			let r = e.charCodeAt(t + 19);
			if (r < 48 || r > 57) return;
			d = (n - 48) * 10 + (r - 48);
		}
		return n(c, a, i, l, u, d, r);
	}
	t.exports = { parseHttpDate: function(e) {
		switch (e[3]) {
			case `,`: return r(e);
			case ` `: return i(e);
			default: return a(e);
		}
	} };
})), nn = /* @__PURE__ */ c$2(((e, t) => {
	let n = c(), { kRedirectCacheControl: i } = r(), { parseCacheControlHeader: a, hasInvalidCacheControlDirective: o, revalidationResponseChangesVary: s, revalidationTargetMatchesCacheKey: l, parseVaryHeader: u, hasVaryStar: d, isInvalidOrWildcardVaryHeader: f, isEtagUsable: p, trimOWS: m, revalidationEtagMatchesCachedValue: h, revalidationResponseAddsVary: g } = en(), { parseHttpDate: _ } = tn();
	function v() {}
	function y(e, t) {
		try {
			return new URL(String(e)).origin === new URL(String(t)).origin;
		} catch {
			return String(e) === String(t);
		}
	}
	let b = [
		200,
		203,
		204,
		206,
		300,
		301,
		308,
		404,
		405,
		410,
		414,
		501
	], x = [206], S = 2147483647e3;
	function C(e, t) {
		for (let n = 0; n < e.length; n++) if (e[n] === t) return !0;
		return !1;
	}
	function w(e, t) {
		if (Array.isArray(t)) for (let n = 0; n < t.length; n++) e.push(t[n]);
		else t != null && e.push(t);
	}
	function T(e, t) {
		if (typeof t != `string`) return;
		let n, r, i;
		try {
			n = new URL(e.origin), r = new URL(e.path, n), i = new URL(t, r);
		} catch {
			return;
		}
		if (i.origin === n.origin) return i.pathname + i.search;
	}
	function E(e, t, r) {
		O(e, {
			...t,
			path: r
		});
		for (let i = 0; i < n.safeHTTPMethods.length; i++) {
			let a = n.safeHTTPMethods[i];
			a !== t.method && O(e, {
				...t,
				method: a,
				path: r
			});
		}
	}
	function D(e, t, n) {
		if (n === void 0) return;
		let r = Array.isArray(n) ? n : [n];
		for (let n = 0; n < r.length; n++) {
			let i = T(t, r[n]);
			i !== void 0 && E(e, t, i);
		}
	}
	function O(e, t) {
		try {
			e.delete(t)?.catch?.(v);
		} catch {}
	}
	function k(e, t, n) {
		e === 304 && O(t, n);
	}
	function A(e, t, n) {
		return n[`no-store`] === !0 || e === `shared` && (n.private === !0 || Object.hasOwn(t, `set-cookie`)) || (t.vary ? f(t.vary) : !1);
	}
	function j(e, t, r, i, a, o) {
		return !(!C(n.safeHTTPMethods, t) || r < 200 || C(x, r) || !C(b, r) && !i.expires && !a.public && a[`max-age`] === void 0 && !(a.private && e === `private`) && (a[`s-maxage`] === void 0 || e !== `shared`) || a[`no-store`] || e === `shared` && (a.private === !0 || Object.hasOwn(i, `set-cookie`)) || i.vary && d(i.vary) || o != null && Object.hasOwn(o, `authorization`) && (!a.public && !a[`s-maxage`] && !a[`must-revalidate`] || typeof o.authorization != `string` || Array.isArray(a[`no-cache`]) && C(a[`no-cache`], `authorization`) || Array.isArray(a.private) && C(a.private, `authorization`)));
	}
	function M(e, t, n, r, i) {
		if (!Number.isInteger(n?.statusCode) || !Number.isFinite(n?.receivedAt)) return;
		let o = n.headers ?? {}, s = o[`cache-control`], c = s ? a(s) : {};
		if (o.vary && d(o.vary) || c[`no-store`] === !0 || e === `shared` && Object.hasOwn(c, `private`) || Object.hasOwn(c, `no-cache`) || c[`must-revalidate`] === !0 || e === `shared` && c[`proxy-revalidate`] === !0) return;
		let l = o[`last-modified`] && C(b, n.statusCode);
		if (!s && !o.expires && !l && !i || !j(e, t, n.statusCode, o, c, r)) return;
		let u = Object.hasOwn(o, `age`) ? P(o.age) : void 0;
		if (u !== void 0 && u >= S) return;
		let f = Object.hasOwn(o, `date`) ? N(o.date) : void 0;
		if (f === null) return;
		let m = f ? Math.max(0, n.receivedAt - f.getTime()) : 0, h = Math.max(m, u ?? 0), g = typeof o.etag == `string` && p(o.etag) || typeof o[`last-modified`] == `string`, _ = F(e, n.receivedAt, u, o, f, c, g) ?? i;
		if (_ !== void 0) return {
			staleAt: n.receivedAt - h + _,
			requiresRevalidation: e === `shared` && Object.hasOwn(c, `s-maxage`)
		};
	}
	function N(e) {
		let t = e;
		if (Array.isArray(t)) {
			if (t.length !== 1) return null;
			t = t[0];
		}
		return typeof t == `string` ? _(t) : null;
	}
	function P(e) {
		let t = e;
		if (Array.isArray(t)) {
			if (t.length !== 1) return S;
			t = t[0];
		}
		if (typeof t != `string` || !/^[\t ]*[0-9]+[\t ]*$/.test(t)) return S;
		let n = BigInt(m(t));
		return n >= BigInt(S / 1e3) ? S : Number(n) * 1e3;
	}
	function F(e, t, n, r, i, a, s) {
		if (e === `shared`) {
			if (o(a, `s-maxage`)) return 0;
			let e = a[`s-maxage`];
			if (e !== void 0) return e * 1e3;
		}
		if (o(a, `max-age`)) return 0;
		let c = a[`max-age`];
		if (c !== void 0) return c * 1e3;
		if (Object.hasOwn(r, `expires`)) {
			if (typeof r.expires != `string`) return 0;
			let e = _(r.expires);
			if (!e || t >= e.getTime()) return 0;
			if (i) {
				if (i >= e) return 0;
				let t = e.getTime() - i.getTime();
				return n !== void 0 && n >= t ? 0 : t;
			}
			return e.getTime() - t;
		}
		if (typeof r[`last-modified`] == `string`) {
			let e = _(r[`last-modified`]);
			if (e) return e.getTime() >= t ? void 0 : (t - e.getTime()) * .1;
		}
		if (a.immutable) return 31536e6;
		if (a[`no-cache`] === !0 && s) return 0;
	}
	t.exports = class {
		#e;
		#t;
		#n;
		#r;
		#i;
		#a;
		#o;
		#s = !1;
		#c = !1;
		#l;
		#u;
		constructor({ store: e, type: t, cacheByDefault: n, onInvalidRevalidation: r }, i, a) {
			this.#r = e, this.#t = t, this.#n = n, this.#e = i, this.#i = a, this.#u = r;
		}
		onRequestStart(e, t) {
			this.#a?.destroy(), this.#a = void 0, this.#s = !1, this.#c = !1, this.#l = void 0, this.#o = t?.history, this.#i.onRequestStart?.(e, t);
		}
		onRequestUpgrade(e, t, n, r) {
			this.#i.onRequestUpgrade?.(e, t, n, r);
		}
		onResponseStart(e, t, r, o) {
			var c;
			let _ = () => this.#i.onResponseStart?.(e, t, r, o), x = this;
			if (!C(n.safeHTTPMethods, this.#e.method) && t >= 200 && t <= 399) return function(e, t, n) {
				E(e, t, t.path), D(e, t, n.location), D(e, t, n[`content-location`]);
			}(this.#r, this.#e, r), _();
			if (this.#o && this.#o.length > 1 && (c = this.#e.headers) != null && (Object.hasOwn(c, `authorization`) || Object.hasOwn(c, `cookie`) || Object.hasOwn(c, `proxy-authorization`))) return _();
			if (this.#o && this.#o.length > 0) {
				for (let e of this.#o) if (!y(e.origin, this.#e.origin)) return _();
			}
			let T = Date.now(), I = this.#o?.[i], L = I?.length > 0 ? function(e, t, n, r, i, a) {
				let o = 1 / 0, s = !1;
				for (let c of n) {
					let n = M(e, t, c, r, i);
					if (n === void 0 || n.staleAt <= a) return;
					o = Math.min(o, n.staleAt), s ||= n.requiresRevalidation;
				}
				return {
					staleAt: o,
					requiresRevalidation: s
				};
			}(this.#t, this.#e.method, I, this.#e.headers, this.#n, T) : void 0;
			if (I?.length > 0 && L === void 0) return _();
			let R = r[`cache-control`], z = R ? a(R) : {};
			if (A(this.#t, r, z)) return O(this.#r, this.#e), _();
			let B = r[`last-modified`] && C(b, t);
			if (!R && !r.expires && !B && !this.#n) return t === 304 && r.vary && f(r.vary) && O(this.#r, this.#e), _();
			if (!j(this.#t, this.#e.method, t, r, z, this.#e.headers)) return t === 304 && (R || A(this.#t, r, z)) && O(this.#r, this.#e), _();
			let V = Object.hasOwn(r, `age`) ? P(r.age) : void 0;
			if (V !== void 0 && V >= S) return k(t, this.#r, this.#e), _();
			let H = Object.hasOwn(r, `date`) ? N(r.date) : void 0;
			if (H === null) return k(t, this.#r, this.#e), _();
			let ee = H ? Math.max(0, T - H.getTime()) : 0, U = Math.max(ee, V ?? 0), W = typeof r.etag == `string` && p(r.etag) || typeof r[`last-modified`] == `string`, G = F(this.#t, T, V, r, H, z, W) ?? this.#n, K = G === 0 && W;
			if (G === void 0 || U >= G && !K) return (R || G !== void 0) && k(t, this.#r, this.#e), _();
			let te = T - U, q = G + te;
			if (L !== void 0 && (q = Math.min(q, L.staleAt)), T >= q && !K) return k(t, this.#r, this.#e), _();
			let J, Y = [];
			if (I) for (let e of I) w(Y, e?.headers?.vary);
			if (w(Y, r.vary), Y.length > 0) {
				for (let e of Y) if (d(e)) return _();
				if (this.#e.headers && !(J = u(Y, this.#e.headers))) return _();
			}
			let ne = z;
			L !== void 0 && (ne = { ...z }, delete ne[`stale-while-revalidate`], delete ne[`stale-if-error`], L.requiresRevalidation === !0 && (ne[`proxy-revalidate`] = !0));
			let re = function(e, t, n, r) {
				let i = -1 / 0, a = -1 / 0, o = -1 / 0;
				if (n[`stale-while-revalidate`] && (i = r + n[`stale-while-revalidate`] * 1e3), n[`stale-if-error`] && (a = r + n[`stale-if-error`] * 1e3), n.immutable && i === -1 / 0 && a === -1 / 0 && (o = t + 31536e6), i === -1 / 0 && a === -1 / 0 && o === -1 / 0) {
					let n = r - e;
					if (n <= 0) return t + 864e5;
					let i = Math.min(Math.max(t - e, 0), 1e3);
					return r + n + i;
				}
				return Math.max(r, i, a, o);
			}(te, T, ne, q), ie = function(e, t) {
				let n = [
					`connection`,
					`proxy-authenticate`,
					`proxy-authentication-info`,
					`proxy-authorization`,
					`proxy-connection`,
					`te`,
					`transfer-encoding`,
					`upgrade`,
					`age`
				], r;
				e.connection && function(e, t) {
					let n = Array.isArray(t) ? t : [t];
					for (let t = 0; t < n.length; t++) {
						let r = n[t].split(`,`);
						for (let t = 0; t < r.length; t++) e.push(m(r[t]).toLowerCase());
					}
				}(n, e.connection), Array.isArray(t[`no-cache`]) && n.push(...t[`no-cache`]), Array.isArray(t.private) && n.push(...t.private);
				for (let t of n) Object.hasOwn(e, t) && (r ??= { ...e }, delete r[t]);
				return r ?? e;
			}(r, z), ae = {
				statusCode: t,
				statusMessage: o,
				headers: ie,
				vary: J,
				cacheControlDirectives: ne,
				cachedAt: te,
				staleAt: q,
				deleteAt: re
			};
			if (t === 304) {
				this.#s = !0;
				let t = !1, i = () => {
					if (!t && (t = !0, this.#s = !1, this.#l)) {
						let { controller: e, trailers: t } = this.#l;
						this.#l = void 0, this.#a?.end(), this.#i.onResponseEnd?.(e, t);
					}
				}, a = (n) => {
					if (!t) {
						t = !0, this.#s = !1, this.#c = !0, this.#l = void 0, this.#a?.destroy();
						try {
							this.#i.onResponseError?.(e, n);
						} catch {}
					}
				}, o = (o) => {
					if (!o) {
						_(), i();
						return;
					}
					let c = l(this.#e, this.#o), u = c && (!h(o, r) || g(o, J));
					if (!c || u || s(o, J)) n.isStream(o.body) && o.body.on(`error`, v).destroy(), O(this.#r, this.#e), _(), i(), u && this.#u?.(this.#e);
					else if (ae.statusCode = o.statusCode, ae.statusMessage = o.statusMessage, ae.etag = o.etag, ae.vary = J ?? o.vary, ae.headers = {
						...o.headers,
						...ie
					}, _(), this.#a = this.#r.createWriteStream(this.#e, ae), !this.#a || !o?.body) i();
					else if (typeof o.body.values == `function`) {
						let n = o.body.values(), r = () => {
							if (!t) try {
								for (let t of n) {
									let n = this.#a?.write(t) === !1;
									if (this.#i.onResponseData?.(e, t), n) return;
								}
								i();
							} catch (e) {
								a(e);
							}
						};
						this.#a.on(`error`, function() {
							x.#a = void 0, x.#r.delete(x.#e), r();
						}).on(`drain`, () => {
							r();
						}).on(`close`, function() {
							x.#a === this && (x.#a = void 0, r());
						}), r();
					} else typeof o.body.on == `function` ? (o.body.on(`data`, (t) => {
						try {
							this.#a?.write(t), this.#i.onResponseData?.(e, t);
						} catch (e) {
							o.body.destroy(), a(e);
						}
					}).on(`end`, () => {
						this.#a?.end(), i();
					}).on(`error`, () => {
						this.#a = void 0, this.#r.delete(this.#e), i();
					}), this.#a.on(`error`, function() {
						x.#a = void 0, x.#r.delete(x.#e);
					}).on(`close`, function() {
						x.#a === this && (x.#a = void 0);
					})) : i();
				}, c = this.#r.get(this.#e);
				c && typeof c.then == `function` ? c.then(o, () => o(void 0)).catch((e) => {
					a(e);
				}) : o(c);
			} else {
				if (typeof r.etag == `string` && p(r.etag) && (ae.etag = r.etag), this.#a = this.#r.createWriteStream(this.#e, ae), !this.#a) return _();
				this.#a.on(`drain`, () => e.resume()).on(`error`, function() {
					x.#a = void 0, x.#r.delete(x.#e);
				}).on(`close`, function() {
					x.#a === this && (x.#a = void 0), e.resume();
				}), _();
			}
		}
		onResponseData(e, t) {
			this.#a?.write(t) === !1 && e.pause(), this.#i.onResponseData?.(e, t);
		}
		onResponseEnd(e, t) {
			this.#c ? this.#c = !1 : this.#s ? this.#l = {
				controller: e,
				trailers: t
			} : (this.#a?.end(), this.#i.onResponseEnd?.(e, t));
		}
		onResponseError(e, t) {
			this.#s = !1, this.#l = void 0, this.#a?.destroy(t), this.#a = void 0, this.#i.onResponseError?.(e, t);
		}
	};
})), rn = /* @__PURE__ */ c$2(((e, t) => {
	let { Writable: r } = (/* @__PURE__ */ n())(`node:stream`), { EventEmitter: i } = (/* @__PURE__ */ n())(`node:events`), { assertCacheKey: a, assertCacheValue: o, createBodyChunkCoalescer: s } = en();
	function c(e, t, n) {
		for (let r = 0; r < t.length; r++) {
			let i = t[r];
			if (i.deleteAt > n && i.method === e.method && l(e, i)) return i;
		}
	}
	function l(e, t) {
		if (t.vary == null) return !0;
		for (let n in t.vary) if (Object.hasOwn(t.vary, n) && !u(e.headers?.[n], t.vary[n])) return !1;
		return !0;
	}
	function u(e, t) {
		if (e == null && t == null) return !0;
		if (e == null && t != null || e != null && t == null) return !1;
		if (Array.isArray(e) && Array.isArray(t)) {
			if (e.length !== t.length) return !1;
			for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
			return !0;
		}
		return e === t;
	}
	t.exports = class extends i {
		#e = 1024;
		#t = 0x6400000;
		#n = 5242880;
		#r = 0;
		#i = 0;
		#a = /* @__PURE__ */ new Map();
		#o = !1;
		constructor(e) {
			if (super(), e) {
				if (typeof e != `object`) throw TypeError(`MemoryCacheStore options must be an object`);
				if (e.maxCount !== void 0) {
					if (typeof e.maxCount != `number` || !Number.isInteger(e.maxCount) || e.maxCount < 0) throw TypeError(`MemoryCacheStore options.maxCount must be a non-negative integer`);
					this.#e = e.maxCount;
				}
				if (e.maxSize !== void 0) {
					if (typeof e.maxSize != `number` || !Number.isInteger(e.maxSize) || e.maxSize < 0) throw TypeError(`MemoryCacheStore options.maxSize must be a non-negative integer`);
					this.#t = e.maxSize;
				}
				if (e.maxEntrySize !== void 0) {
					if (typeof e.maxEntrySize != `number` || !Number.isInteger(e.maxEntrySize) || e.maxEntrySize < 0) throw TypeError(`MemoryCacheStore options.maxEntrySize must be a non-negative integer`);
					this.#n = e.maxEntrySize;
				}
			}
		}
		get size() {
			return this.#r;
		}
		isFull() {
			return this.#r >= this.#t || this.#i >= this.#e;
		}
		get(e) {
			a(e);
			let t = `${e.origin}:${e.path}`, n = Date.now(), r = this.#a.get(t), i = r ? c(e, r, n) : null;
			return i == null ? void 0 : {
				statusMessage: i.statusMessage,
				statusCode: i.statusCode,
				headers: i.headers,
				body: i.body,
				vary: i.vary ? i.vary : void 0,
				etag: i.etag,
				cacheControlDirectives: i.cacheControlDirectives,
				cachedAt: i.cachedAt,
				staleAt: i.staleAt,
				deleteAt: i.deleteAt
			};
		}
		createWriteStream(e, t) {
			a(e), o(t);
			let n = `${e.origin}:${e.path}`, i = this, l = {
				...e,
				...t,
				body: [],
				size: 0
			}, u = s(l.body);
			return new r({
				write(e, t, n) {
					typeof e == `string` && (e = Buffer.from(e, t)), l.size += e.byteLength, l.size >= i.#n ? this.destroy() : u.push(e), n(null);
				},
				final(t) {
					u.flush();
					let r = i.#a.get(n);
					r || (r = [], i.#a.set(n, r));
					let a = c(e, r, Date.now());
					if (a) {
						let e = r.indexOf(a);
						r.splice(e, 1, l), i.#r -= a.size;
					} else r.push(l), i.#i += 1;
					if (i.#r += l.size, i.#r > i.#t || i.#i > i.#e) {
						i.#o ||= (i.emit(`maxSizeExceeded`, {
							size: i.#r,
							maxSize: i.#t,
							count: i.#i,
							maxCount: i.#e
						}), !0);
						for (let [e, t] of i.#a) {
							for (let e of t.splice(0, t.length / 2)) i.#r -= e.size, --i.#i;
							t.length === 0 && i.#a.delete(e);
						}
						i.#r < i.#t && i.#i < i.#e && (i.#o = !1);
					}
					t(null);
				}
			});
		}
		delete(e) {
			if (typeof e != `object`) throw TypeError(`expected key to be object, got ${typeof e}`);
			let t = `${e.origin}:${e.path}`;
			for (let e of this.#a.get(t) ?? []) this.#r -= e.size, --this.#i;
			this.#a.delete(t);
		}
	};
})), an = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`);
	t.exports = class {
		#e = !1;
		#t;
		#n;
		#r;
		#i;
		constructor(e, t, n) {
			if (typeof e != `function`) throw TypeError(`callback must be a function`);
			this.#t = e, this.#n = t, this.#i = n;
		}
		onRequestStart(e, t) {
			this.#e = !1, this.#r = t;
		}
		onRequestUpgrade(e, t, n, r) {
			this.#n.onRequestUpgrade?.(e, t, n, r);
		}
		onResponseStart(e, t, n, i) {
			if (r(this.#t != null), this.#e = t === 304 || this.#i && t >= 500 && t <= 504, this.#t(this.#e, this.#r, t, n), this.#t = null, this.#e) return !0;
			this.#n.onRequestStart?.(e, this.#r), this.#n.onResponseStart?.(e, t, n, i);
		}
		onResponseData(e, t) {
			if (!this.#e) return this.#n.onResponseData?.(e, t);
		}
		onResponseEnd(e, t) {
			this.#e || this.#n.onResponseEnd?.(e, t);
		}
		onResponseError(e, t) {
			if (!this.#e) {
				if (this.#t &&= (this.#t(!1), null), typeof this.#n.onResponseError == `function`) this.#n.onResponseError(e, t);
				else throw t;
			}
		}
	};
})), on = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:assert`), { Readable: o } = (/* @__PURE__ */ n())(`node:stream`), s = c(), l = nn(), u = rn(), d = an(), { assertCacheStore: f, assertCacheMethods: p, makeCacheKey: m, normalizeHeaders: h, revalidationResponseAddsVary: g, revalidationTargetMatchesCacheKey: _, parseCacheControlHeader: v, isInvalidOrWildcardVaryHeader: y, parseVaryHeader: b, trimOWS: x, revalidationEtagMatchesCachedValue: S } = en(), { AbortError: C } = a(), { parseHttpDate: w } = tn(), { kInterceptorKind: T } = r(), E = () => {};
	function D(e, t) {
		for (let n = 0; n < e.length; n++) if (e[n] === t) return !0;
		return !1;
	}
	let O = {
		"http:": `80`,
		"https:": `443`
	};
	function k(e, t, { headers: n = {} }) {
		return !!(t?.[`no-cache`] || e.cacheControlDirectives?.[`no-cache`] && !Array.isArray(e.cacheControlDirectives[`no-cache`]) || n[`if-modified-since`] || n[`if-none-match`]);
	}
	function A(e, t) {
		return e.cacheControlDirectives?.[`must-revalidate`] === !0 || t === `shared` && (e.cacheControlDirectives?.[`proxy-revalidate`] === !0 || e.cacheControlDirectives?.[`s-maxage`] !== void 0);
	}
	function j(e, t) {
		try {
			e.delete(t)?.catch?.(E);
		} catch {}
	}
	function M(e, t) {
		let n = {
			...e.headers,
			"if-modified-since": function(e) {
				let t = e?.[`last-modified`];
				if (typeof t == `string` && w(t)) return t;
			}(t.headers) ?? new Date(t.cachedAt).toUTCString()
		};
		if (t.etag && (n[`if-none-match`] = t.etag), t.vary) for (let e in t.vary) t.vary[e] != null && (n[e] = t.vary[e]);
		return n;
	}
	function N(e, t, n, r, i, a) {
		if (a?.[`only-if-cached`]) {
			let e = !1;
			try {
				if (typeof r.onConnect == `function` && (r.onConnect(() => {
					e = !0;
				}), e) || typeof r.onHeaders == `function` && (r.onHeaders(504, [], E, `Gateway Timeout`), e)) return;
				typeof r.onComplete == `function` && r.onComplete([]);
			} catch (e) {
				typeof r.onError == `function` && r.onError(e);
			}
			return !0;
		}
		return e(i, new l(t, n, r));
	}
	function P(e, t, n, r, a, c) {
		let l = s.isStream(n.body) ? n.body : o.from(n.body ?? []);
		i(!l.destroyed, `stream should not be destroyed`), i(!l.readableDidRead, `stream should not be readableDidRead`);
		let u = {
			resume() {
				l.resume();
			},
			pause() {
				l.pause();
			},
			get paused() {
				return l.isPaused();
			},
			get aborted() {
				return l.destroyed;
			},
			get reason() {
				return l.errored;
			},
			abort(e) {
				l.destroy(e ?? new C());
			}
		};
		l.on(`error`, function(t) {
			this.readableEnded || e.onResponseError?.(u, t);
		}).on(`close`, function() {
			if (!this.errored) try {
				e.onResponseEnd?.(u, {});
			} catch (t) {
				e.onResponseError?.(u, t);
			}
		});
		try {
			e.onRequestStart?.(u, a);
		} catch (e) {
			l.destroy(e);
			return;
		}
		if (l.destroyed) return;
		let d = {
			...n.headers,
			age: String(r)
		};
		c && (d.warning = `110 - "response is stale"`), u.rawHeaders = s.toRawHeaders(d);
		try {
			e.onResponseStart?.(u, n.statusCode, d, n.statusMessage);
		} catch (e) {
			l.destroy(e);
			return;
		}
		t.method === `HEAD` ? l.destroy() : l.on(`data`, function(t) {
			try {
				e.onResponseData?.(u, t);
			} catch (e) {
				l.destroy(e);
			}
		});
	}
	function F(e, t, n, r, i, a, o) {
		if (!o) return N(e, t, n, r, i, a);
		if (t.type === `shared` && Object.hasOwn(o.headers, `set-cookie`)) return s.isStream(o.body) && o.body.on(`error`, E).destroy(), j(t.store, n), N(e, t, n, r, i, a);
		let c = Date.now();
		if (c > o.deleteAt) return e(i, new l(t, n, r));
		let u = Math.round((c - o.cachedAt) / 1e3), f = a?.[`max-age`] !== void 0 && u >= a[`max-age`], p = f || function(e, t, n) {
			let r = Date.now();
			return r > e.staleAt ? !A(e, n) && t?.[`max-stale`] ? r > e.staleAt + t[`max-stale`] * 1e3 : !0 : t?.[`min-fresh`] ? e.staleAt - r <= t[`min-fresh`] * 1e3 : !1;
		}(o, a, t.type), m = f || k(o, a, i);
		if (p || m) {
			if (s.isStream(i.body) && s.bodyLength(i.body) !== 0) return e(i, new l(t, n, r));
			if (!m && function(e, t) {
				let n = e.cacheControlDirectives?.[`stale-while-revalidate`];
				return !n || A(e, t) ? !1 : Date.now() <= e.staleAt + n * 1e3;
			}(o, t.type)) return P(r, i, o, u, null, !0), queueMicrotask(() => {
				let r = M(i, o), a = {
					onRequestStart() {},
					onRequestUpgrade() {},
					onResponseStart() {},
					onResponseData() {},
					onResponseEnd() {},
					onResponseError() {}
				}, s = () => {
					j(t.store, n), e(i, new l(t, n, a));
				};
				e({
					...i,
					headers: r
				}, new l({
					...t,
					onInvalidRevalidation: s
				}, n, a));
			}), !0;
			let f = !1;
			if (!A(o, t.type)) {
				let e = o.cacheControlDirectives[`stale-if-error`] ?? a?.[`stale-if-error`];
				e && (f = c < o.staleAt + e * 1e3);
			}
			let h = M(i, o), x = () => (s.isStream(o.body) && o.body.on(`error`, E).destroy(), j(t.store, n), e(i, new l(t, n, r)));
			return e({
				...i,
				headers: h
			}, new d((e, a, c, l) => {
				if (e) {
					if (c === 304) {
						if (!_(n, a?.history) || !S(o, l) || function(e, t) {
							if (t.vary && y(t.vary) || e === `shared` && Object.hasOwn(t, `set-cookie`)) return !0;
							let n = t[`cache-control`];
							if (!n) return !1;
							let r = v(n);
							return r[`no-store`] === !0 || e === `shared` && r.private === !0;
						}(t.type, l)) return x();
						if (l[`cache-control`] !== void 0) j(t.store, n);
						else if (g(o, l.vary ? b(l.vary, i.headers) : void 0)) return x();
					}
					P(r, i, o, u, a, p);
				} else s.isStream(o.body) && o.body.on(`error`, E).destroy();
			}, new l(t, n, r), f));
		}
		s.isStream(i.body) && i.body.on(`error`, E).destroy(), P(r, i, o, u, null, !1);
	}
	t.exports = (e = {}) => {
		let { store: t = new u(), methods: n = [`GET`], cacheByDefault: r = void 0, type: i = `shared`, origins: a = void 0 } = e;
		if (typeof e != `object` || !e) throw TypeError(`expected type of opts to be an Object, got ${e === null ? `null` : typeof e}`);
		if (f(t, `opts.store`), p(n, `opts.methods`), function(e, t) {
			if (e !== void 0) {
				if (!Array.isArray(e)) throw TypeError(`expected ${t} to be an array or undefined, got ${typeof e}`);
				for (let n = 0; n < e.length; n++) {
					let r = e[n];
					if (typeof r != `string` && !(r instanceof RegExp)) throw TypeError(`expected ${t}[${n}] to be a string or RegExp, got ${typeof r}`);
				}
			}
		}(a, `opts.origins`), r !== void 0 && typeof r != `number`) throw TypeError(`expected opts.cacheByDefault to be number or undefined, got ${typeof r}`);
		if (i !== void 0 && i !== `shared` && i !== `private`) throw TypeError(`expected opts.type to be shared, private, or undefined, got ${typeof i}`);
		let o = {
			store: t,
			methods: n,
			cacheByDefault: r,
			type: i
		}, c = [];
		for (let e = 0; e < s.safeHTTPMethods.length; e++) {
			let t = s.safeHTTPMethods[e];
			D(n, t) || c.push(t);
		}
		let d = (e) => (n, r) => {
			if (!n.origin || D(c, n.method)) return e(n, r);
			if (a !== void 0) {
				let t = n.origin.toString().toLowerCase(), i = !1;
				for (let e = 0; e < a.length; e++) {
					let n = a[e];
					if (typeof n == `string`) {
						if (n.toLowerCase() === t) {
							i = !0;
							break;
						}
					} else if (n.test(t)) {
						i = !0;
						break;
					}
				}
				if (!i) return e(n, r);
			}
			n = {
				...n,
				headers: h(n)
			};
			let i = n.headers?.[`cache-control`] ? v(n.headers[`cache-control`]) : function(e) {
				let t = e?.pragma;
				if (!t) return !1;
				let n = Array.isArray(t) ? t : [t];
				for (let e = 0; e < n.length; e++) {
					let t = n[e];
					if (typeof t != `string`) continue;
					let r = t.split(`,`);
					for (let e = 0; e < r.length; e++) if (x(r[e]).toLowerCase() === `no-cache`) return !0;
				}
				return !1;
			}(n.headers) ? { "no-cache": !0 } : void 0;
			if (i?.[`no-store`]) return e(n, r);
			if (!function(e, t) {
				if (!Object.hasOwn(e, `host`)) return !0;
				let n = e.host, r;
				if (typeof n != `string`) return !1;
				try {
					r = new URL(t);
				} catch {
					return !1;
				}
				let i = n.toLowerCase();
				return i === r.host || r.port === `` && O[r.protocol] !== void 0 && i === `${r.host}:${O[r.protocol]}`;
			}(n.headers, n.origin)) return i?.[`only-if-cached`] && D(s.safeHTTPMethods, n.method) ? N(e, o, void 0, r, n, i) : e(n, r);
			let u = m(n);
			if (!D(s.safeHTTPMethods, n.method)) return e(n, new l(o, u, r));
			let d = t.get(u);
			return d && typeof d.then == `function` ? d.then((t) => F(e, o, u, r, n, i, t)).catch((e) => {
				if (typeof r.onResponseError == `function`) r.onResponseError({
					rawHeaders: [],
					rawTrailers: [],
					pause() {},
					resume() {},
					get paused() {
						return !1;
					},
					get aborted() {
						return !1;
					},
					get reason() {
						return null;
					},
					abort() {}
				}, e);
				else throw e;
			}) : F(e, o, u, r, n, i, d);
		};
		return d[T] = `cache`, d;
	};
})), sn = /* @__PURE__ */ c$2(((e, t) => {
	let { createInflate: r, createGunzip: i, createBrotliDecompress: o, createZstdDecompress: s } = (/* @__PURE__ */ n())(`node:zlib`), { pipeline: c, Transform: l } = (/* @__PURE__ */ n())(`node:stream`), { InvalidArgumentError: u, ResponseExceededMaxSizeError: d } = a(), f = at(), { runtimeFeatures: p } = E();
	var m = class {
		#e;
		#t;
		#n;
		#r = !1;
		constructor(e, t, n) {
			this.#e = e, this.#t = t, this.#n = n, this.target = null;
		}
		pause() {
			this.#r || (this.#r = !0, this.#e());
		}
		resume() {
			this.#r && (this.#r = !1, this.#t());
		}
		abort(e) {
			this.target?.abort(e), this.#n(e);
		}
		get paused() {
			return this.#r;
		}
		get aborted() {
			return this.target?.aborted ?? !1;
		}
		get reason() {
			return this.target?.reason ?? null;
		}
		get rawHeaders() {
			return this.target?.rawHeaders ?? null;
		}
		set rawHeaders(e) {
			this.target && (this.target.rawHeaders = e);
		}
		get rawTrailers() {
			return this.target?.rawTrailers ?? null;
		}
		set rawTrailers(e) {
			this.target && (this.target.rawTrailers = e);
		}
	};
	let h = {
		gzip: i,
		"x-gzip": i,
		br: o,
		deflate: r,
		compress: r,
		"x-compress": r,
		...p.has(`zstd`) ? { zstd: s } : {}
	}, g = [204, 304];
	function _(e) {
		let t = 0;
		return new l({ transform(n, r, i) {
			let a = t + n.length;
			a > e ? i(new d(`Decompressed response size (${a}) exceeded maxSize (${e})`)) : (t = a, i(null, n));
		} });
	}
	let v = !1;
	var y = class extends f {
		#e = [];
		#t;
		#n;
		#r;
		#i;
		#a = 0;
		#o = !1;
		#s = !1;
		#c = !1;
		#l = !1;
		#u = !1;
		#d = !1;
		#f = !1;
		#p;
		#m;
		constructor(e, { skipStatusCodes: t = g, skipErrorResponses: n = !0, maxSize: r = 0 } = {}) {
			if (!Number.isSafeInteger(r) || r < 0) throw new u(`maxSize must be a non-negative integer`);
			super(e), this.#n = t, this.#r = n, this.#i = r, this.#m = new m(() => this.#h(), () => this.#g(), (e) => {
				this.#s && !this.#o && this.onResponseError(this.#m, e);
			});
		}
		#h() {
			this.#_();
		}
		#g() {
			let e = this.#u;
			this.#y(), e || (this.#v(), this.#b());
		}
		#_() {
			!this.#l && !this.#o && (this.#l = !0, this.#m.target?.pause());
		}
		#v() {
			this.#l && !this.#m.paused && !this.#c && (this.#l = !1, this.#s || this.#m.target?.resume());
		}
		#y() {
			if (!(this.#o || this.#m.paused || !this.#p)) {
				if (this.#u) this.#d = !0;
				else {
					this.#u = !0;
					try {
						do {
							this.#d = !1;
							let e;
							for (; !this.#o && !this.#m.paused && (e = this.#p.read()) !== null;) {
								if (this.#i > 0) {
									let t = this.#a + e.length;
									if (t > this.#i) {
										this.#w(new d(`Decompressed response size (${t}) exceeded maxSize (${this.#i})`));
										return;
									}
									this.#a = t;
								}
								try {
									super.onResponseData(this.#m, e) === !1 && !this.#m.paused && this.#m.pause();
								} catch (e) {
									this.#w(e);
									return;
								}
							}
						} while (this.#d && !this.#o && !this.#m.paused);
					} finally {
						this.#u = !1;
					}
					this.#v(), this.#b();
				}
			}
		}
		#b() {
			if (!(this.#o || !this.#f || this.#m.paused || this.#u)) {
				this.#k();
				try {
					super.onResponseEnd(this.#m, this.#t);
				} catch (e) {
					this.#w(e);
					return;
				}
				this.#o = !0;
			}
		}
		#x() {
			this.#o || (this.#f = !0, this.#y(), this.#b());
		}
		#S(e, t) {
			return !!(!e || t < 200 || this.#n.includes(t) || this.#r && t >= 400);
		}
		#C(e) {
			let t = e.split(`,`);
			if (t.length > 5) throw Error(`too many content-encodings in response: ${t.length}, maximum allowed is 5`);
			let n = [];
			for (let e = t.length - 1; e >= 0; e--) {
				let r = t[e].trim();
				if (r) {
					if (!h[r]) return n.length = 0, n;
					n.push(h[r]());
				}
			}
			if (n.length < 2) return n;
			let r = [];
			for (let e = 0; e < n.length; e++) r.push(n[e]), e < n.length - 1 && this.#i > 0 && r.push(_(this.#i));
			return r;
		}
		#w(e) {
			this.#o || (this.#s ? this.onResponseError(this.#m, e) : this.#m.abort(e));
		}
		#T(e) {
			this.#p = e, e.on(`readable`, () => this.#y()), e.on(`error`, (e) => this.#w(e));
		}
		#E() {
			let e = this.#e[0];
			this.#T(e), e.on(`end`, () => this.#x());
		}
		#D() {
			let e = this.#e[this.#e.length - 1];
			this.#T(e), c(this.#e, (e) => {
				this.#o || (e ? this.#w(e) : this.#x());
			});
		}
		#O() {
			this.#e[0].on(`drain`, () => {
				this.#o || (this.#c = !1, this.#m.paused || (this.#y(), this.#v()));
			});
		}
		#k() {
			this.#e.length = 0, this.#p = void 0;
		}
		onRequestStart(e, t) {
			return this.#m.target = e, super.onRequestStart(this.#m, t);
		}
		onRequestUpgrade(e, t, n, r) {
			return super.onRequestUpgrade(this.#m, t, n, r);
		}
		onResponseStart(e, t, n, r) {
			let i = n[`content-encoding`], a = Array.isArray(i) ? i.join(`,`) : i;
			if (this.#S(a, t)) return super.onResponseStart(this.#m, t, n, r);
			let o = this.#C(a.toLowerCase());
			if (o.length === 0) return this.#k(), super.onResponseStart(this.#m, t, n, r);
			this.#e = o;
			let { "content-encoding": s, "content-length": c, ...l } = n;
			if (this.#m.rawHeaders) {
				let e = this.#m.rawHeaders;
				if (Array.isArray(e)) {
					let t = [];
					for (let n = 0; n < e.length; n += 2) {
						let r = e[n], i = (Buffer.isBuffer(r) ? r.toString(`latin1`) : `${r}`).toLowerCase();
						i !== `content-encoding` && i !== `content-length` && t.push(e[n], e[n + 1]);
					}
					e.splice(0, e.length, ...t);
				} else if (typeof e == `object`) for (let t of Object.keys(e)) {
					let n = t.toLowerCase();
					(n === `content-encoding` || n === `content-length`) && delete e[t];
				}
			}
			return this.#O(), this.#e.length === 1 ? this.#E() : this.#D(), super.onResponseStart(this.#m, t, l, r);
		}
		onResponseData(e, t) {
			if (this.#e.length > 0) this.#e[0].write(t) || (this.#c = !0, this.#_());
			else return super.onResponseData(this.#m, t);
		}
		onResponseEnd(e, t) {
			if (this.#e.length > 0) this.#s = !0, this.#t = t, this.#e[0].end();
			else return super.onResponseEnd(this.#m, t);
		}
		onResponseError(e, t) {
			if (!this.#o) {
				this.#o = !0;
				for (let e of this.#e) e.destroy();
				this.#k(), super.onResponseError(this.#m, t);
			}
		}
	};
	t.exports = function(e = {}) {
		return v ||= (process.emitWarning(`DecompressInterceptor is experimental and subject to change`, `ExperimentalWarning`), !0), (t) => (n, r) => t(n, new y(r, e));
	};
})), cn = /* @__PURE__ */ c$2(((e, t) => {
	let { RequestAbortedError: n } = a();
	t.exports = class {
		#e;
		#t = !1;
		#n = null;
		#r = [];
		#i = 5242880;
		#a = 0;
		#o = {};
		#s = ``;
		#c = !1;
		#l = !1;
		#u = !1;
		#d = !1;
		#f = null;
		#p = null;
		constructor(e, t, n = 5242880) {
			this.#e = e, this.#p = t, this.#i = n;
		}
		addWaitingHandler(e) {
			if (this.#d || this.#u) return !1;
			let t = this.#m(e), n = t.controller;
			try {
				if (this.#t) {
					if (e.onRequestStart?.(n, this.#n), n.aborted) return t.done = !0, !0;
					this.#l && e.onResponseStart?.(n, this.#a, this.#o, this.#s);
				} else t.pendingStart = !0;
			} catch {
				return t.done = !0, !0;
			}
			return n.aborted || this.#r.push(t), !0;
		}
		onRequestStart(e, t) {
			if (this.#f = e, !this.#t) {
				this.#t = !0, this.#n = t;
				for (let e of this.#r) if (e.pendingStart && !e.done && !e.controller.aborted) {
					e.pendingStart = !1;
					try {
						e.handler.onRequestStart?.(e.controller, t);
					} catch {
						e.done = !0;
					}
				}
				this.#v();
			}
			this.#e.onRequestStart?.(e, t);
		}
		onRequestUpgrade(e, t, n, r) {
			this.#e.onRequestUpgrade?.(e, t, n, r);
		}
		onResponseStart(e, t, n, r) {
			this.#l = !0, this.#a = t, this.#o = n, this.#s = r, this.#e.onResponseStart?.(e, t, n, r);
			for (let e of this.#r) {
				let { handler: i, controller: a } = e;
				if (e.done || a.aborted) e.done = !0;
				else {
					try {
						i.onResponseStart?.(a, t, n, r);
					} catch {}
					a.aborted && (e.done = !0);
				}
			}
			this.#v();
		}
		onResponseData(e, t) {
			if (!(this.#c || this.#d)) {
				this.#u = !0, this.#e.onResponseData?.(e, t);
				for (let e of this.#r) {
					let { handler: n, controller: r } = e;
					if (e.done || r.aborted) e.done = !0;
					else if (r.paused) this.#h(e, t);
					else {
						try {
							n.onResponseData?.(r, t);
						} catch {}
						r.aborted && (e.done = !0, e.bufferedChunks = [], e.bufferedBytes = 0);
					}
				}
				this.#v();
			}
		}
		onResponseEnd(e, t) {
			if (!(this.#c || this.#d)) {
				this.#d = !0, this.#e.onResponseEnd?.(e, t);
				for (let e of this.#r) if (e.done || e.controller.aborted) e.done = !0;
				else if (this.#g(e), e.done || e.controller.aborted) e.done = !0;
				else if (e.controller.paused && e.bufferedChunks.length > 0) e.pendingTrailers = t;
				else {
					try {
						e.handler.onResponseEnd?.(e.controller, t);
					} catch {}
					e.done = !0;
				}
				this.#v(), this.#p?.();
			}
		}
		onResponseError(e, t) {
			if (!this.#d) {
				this.#c = !0, this.#d = !0, this.#e.onResponseError?.(e, t);
				for (let e of this.#r) this.#_(e, t);
				this.#r = [], this.#p?.();
			}
		}
		#m(e) {
			let t = {
				handler: e,
				controller: null,
				bufferedChunks: [],
				bufferedBytes: 0,
				pendingTrailers: null,
				done: !1,
				pendingStart: !1
			}, n = {
				aborted: !1,
				paused: !1,
				reason: null
			};
			return t.controller = {
				resume: () => {
					if (!n.aborted) {
						if (n.paused = !1, this.#g(t), this.#d && t.pendingTrailers && t.bufferedChunks.length === 0 && !n.paused && !n.aborted) {
							try {
								t.handler.onResponseEnd?.(t.controller, t.pendingTrailers);
							} catch {}
							t.pendingTrailers = null, t.done = !0;
						}
						this.#v();
					}
				},
				pause: () => {
					n.aborted || (n.paused = !0);
				},
				get paused() {
					return n.paused;
				},
				get aborted() {
					return n.aborted;
				},
				get reason() {
					return n.reason;
				},
				abort: (e) => {
					n.aborted = !0, n.reason = e ?? null, t.done = !0, t.pendingTrailers = null, t.bufferedChunks = [], t.bufferedBytes = 0;
				}
			}, t;
		}
		#h(e, t) {
			if (e.done || e.controller.aborted) {
				e.done = !0, e.bufferedChunks = [], e.bufferedBytes = 0;
				return;
			}
			let r = Buffer.from(t);
			if (e.bufferedChunks.push(r), e.bufferedBytes += r.length, e.bufferedBytes > this.#i) {
				let t = new n(`Deduplicated waiting handler exceeded maxBufferSize (${this.#i} bytes) while paused`);
				this.#_(e, t);
			}
		}
		#g(e) {
			let { handler: t, controller: n } = e;
			for (; !e.done && !n.aborted && !n.paused && e.bufferedChunks.length > 0;) {
				let r = e.bufferedChunks.shift();
				e.bufferedBytes -= r.length;
				try {
					t.onResponseData?.(n, r);
				} catch {}
				if (n.aborted) {
					e.done = !0, e.pendingTrailers = null, e.bufferedChunks = [], e.bufferedBytes = 0;
					break;
				}
			}
		}
		#_(e, t) {
			if (!e.done) {
				e.done = !0, e.pendingTrailers = null, e.bufferedChunks = [], e.bufferedBytes = 0;
				try {
					e.controller.abort(t), e.handler.onResponseError?.(e.controller, t);
				} catch {}
			}
		}
		#v() {
			this.#r = this.#r.filter((e) => e.done === !1);
		}
	};
})), ln = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:diagnostics_channel`), a = c(), o = cn(), { normalizeHeaders: s, makeCacheKey: l, makeDeduplicationKey: u } = en(), { kInterceptorKind: d } = r(), f = i.channel(`undici:request:pending-requests`);
	t.exports = (e = {}) => {
		let { methods: t = [`GET`], skipHeaderNames: n = [], excludeHeaderNames: r = [], maxBufferSize: i = 5242880 } = e;
		if (typeof e != `object` || !e) throw TypeError(`expected type of opts to be an Object, got ${e === null ? `null` : typeof e}`);
		if (!Array.isArray(t)) throw TypeError(`expected opts.methods to be an array, got ${typeof t}`);
		for (let e of t) if (!a.safeHTTPMethods.includes(e)) throw TypeError(`expected opts.methods to only contain safe HTTP methods, got ${e}`);
		if (!Array.isArray(n)) throw TypeError(`expected opts.skipHeaderNames to be an array, got ${typeof n}`);
		if (!Array.isArray(r)) throw TypeError(`expected opts.excludeHeaderNames to be an array, got ${typeof r}`);
		if (!Number.isFinite(i) || i <= 0) throw TypeError(`expected opts.maxBufferSize to be a positive finite number, got ${i}`);
		let c = new Set(n.map((e) => e.toLowerCase())), p = new Set(r.map((e) => e.toLowerCase())), m = /* @__PURE__ */ new Map(), h = (e) => (n, r) => {
			if (!n.origin || t.includes(n.method) === !1) return e(n, r);
			if (n = {
				...n,
				headers: s(n)
			}, c.size > 0) {
				for (let t of Object.keys(n.headers)) if (c.has(t.toLowerCase())) return e(n, r);
			}
			let a = l(n), d = u(a, p), h = m.get(d);
			if (h) return h.addWaitingHandler(r) ? !0 : e(n, r);
			let g = new o(r, () => {
				m.delete(d), f.hasSubscribers && f.publish({
					size: m.size,
					key: d,
					type: `removed`
				});
			}, i);
			return m.set(d, g), f.hasSubscribers && f.publish({
				size: m.size,
				key: d,
				type: `added`
			}), e(n, g);
		};
		return h[d] = `deduplicate`, h;
	};
})), un = /* @__PURE__ */ c$2(((e, t) => {
	let { Writable: r } = (/* @__PURE__ */ n())(`node:stream`), { assertCacheKey: i, assertCacheValue: a, createBodyChunkCoalescer: o } = en(), s;
	t.exports = class {
		#e = 2e9;
		#t = 1 / 0;
		#n;
		#r;
		#i;
		#a;
		#o;
		#s;
		#c;
		#l;
		constructor(e) {
			if (e) {
				if (typeof e != `object`) throw TypeError(`SqliteCacheStore options must be an object`);
				if (e.maxEntrySize !== void 0) {
					if (typeof e.maxEntrySize != `number` || !Number.isInteger(e.maxEntrySize) || e.maxEntrySize < 0) throw TypeError(`SqliteCacheStore options.maxEntrySize must be a non-negative integer`);
					if (e.maxEntrySize > 2e9) throw TypeError(`SqliteCacheStore options.maxEntrySize must be less than 2gb`);
					this.#e = e.maxEntrySize;
				}
				if (e.maxCount !== void 0) {
					if (typeof e.maxCount != `number` || !Number.isInteger(e.maxCount) || e.maxCount < 0) throw TypeError(`SqliteCacheStore options.maxCount must be a non-negative integer`);
					this.#t = e.maxCount;
				}
			}
			s ||= (/* @__PURE__ */ n())(`node:sqlite`).DatabaseSync, this.#n = new s(e?.location ?? `:memory:`), this.#n.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA temp_store = memory;
      PRAGMA optimize;

      CREATE TABLE IF NOT EXISTS cacheInterceptorV4 (
        -- Data specific to us
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL,
        method TEXT NOT NULL,

        -- Data returned to the interceptor
        body BUF NULL,
        deleteAt INTEGER NOT NULL,
        statusCode INTEGER NOT NULL,
        statusMessage TEXT NOT NULL,
        headers TEXT NULL,
        cacheControlDirectives TEXT NULL,
        etag TEXT NULL,
        vary TEXT NULL,
        cachedAt INTEGER NOT NULL,
        staleAt INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_cacheInterceptorV4_getValuesQuery ON cacheInterceptorV4(url, method, deleteAt);
      CREATE INDEX IF NOT EXISTS idx_cacheInterceptorV4_deleteByUrlQuery ON cacheInterceptorV4(deleteAt);
    `), this.#r = this.#n.prepare(`
      SELECT
        id,
        body,
        deleteAt,
        statusCode,
        statusMessage,
        headers,
        etag,
        cacheControlDirectives,
        vary,
        cachedAt,
        staleAt
      FROM cacheInterceptorV4
      WHERE
        url = ?
        AND method = ?
      ORDER BY
        deleteAt ASC
    `), this.#i = this.#n.prepare(`
      UPDATE cacheInterceptorV4 SET
        body = ?,
        deleteAt = ?,
        statusCode = ?,
        statusMessage = ?,
        headers = ?,
        etag = ?,
        cacheControlDirectives = ?,
        cachedAt = ?,
        staleAt = ?
      WHERE
        id = ?
    `), this.#a = this.#n.prepare(`
      INSERT INTO cacheInterceptorV4 (
        url,
        method,
        body,
        deleteAt,
        statusCode,
        statusMessage,
        headers,
        etag,
        cacheControlDirectives,
        vary,
        cachedAt,
        staleAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `), this.#s = this.#n.prepare(`DELETE FROM cacheInterceptorV4 WHERE url = ?`), this.#c = this.#n.prepare(`SELECT COUNT(*) AS total FROM cacheInterceptorV4`), this.#o = this.#n.prepare(`DELETE FROM cacheInterceptorV4 WHERE deleteAt <= ?`), this.#l = this.#t === 1 / 0 ? null : this.#n.prepare(`
        DELETE FROM cacheInterceptorV4
        WHERE id IN (
          SELECT
            id
          FROM cacheInterceptorV4
          ORDER BY cachedAt ASC
          LIMIT ?
        )
      `);
		}
		close() {
			this.#n.close();
		}
		get(e) {
			i(e);
			let t = this.#f(e);
			return t ? {
				body: t.body ? Buffer.from(t.body.buffer, t.body.byteOffset, t.body.byteLength) : void 0,
				statusCode: t.statusCode,
				statusMessage: t.statusMessage,
				headers: t.headers ? JSON.parse(t.headers) : void 0,
				etag: t.etag ? t.etag : void 0,
				vary: t.vary ? JSON.parse(t.vary) : void 0,
				cacheControlDirectives: t.cacheControlDirectives ? JSON.parse(t.cacheControlDirectives) : void 0,
				cachedAt: t.cachedAt,
				staleAt: t.staleAt,
				deleteAt: t.deleteAt
			} : void 0;
		}
		set(e, t) {
			i(e);
			let n = this.#d(e), r = Array.isArray(t.body) ? Buffer.concat(t.body) : t.body, a = r?.byteLength;
			if (a && a > this.#e) return;
			let o = this.#f(e, !0);
			o ? this.#i.run(r, t.deleteAt, t.statusCode, t.statusMessage, t.headers ? JSON.stringify(t.headers) : null, t.etag ? t.etag : null, t.cacheControlDirectives ? JSON.stringify(t.cacheControlDirectives) : null, t.cachedAt, t.staleAt, o.id) : (this.#a.run(n, e.method, r, t.deleteAt, t.statusCode, t.statusMessage, t.headers ? JSON.stringify(t.headers) : null, t.etag ? t.etag : null, t.cacheControlDirectives ? JSON.stringify(t.cacheControlDirectives) : null, t.vary ? JSON.stringify(t.vary) : null, t.cachedAt, t.staleAt), this.#u());
		}
		createWriteStream(e, t) {
			i(e), a(t);
			let n = 0, s = [], c = o(s), l = this;
			return new r({
				decodeStrings: !0,
				write(e, t, r) {
					(n += e.byteLength) < l.#e ? c.push(e) : this.destroy(), r();
				},
				final(n) {
					c.flush(), l.set(e, {
						...t,
						body: s
					}), n();
				}
			});
		}
		delete(e) {
			if (typeof e != `object`) throw TypeError(`expected key to be object, got ${typeof e}`);
			this.#s.run(this.#d(e));
		}
		#u() {
			if (Number.isFinite(this.#t) && this.size <= this.#t) return 0;
			{
				let e = this.#o.run(Date.now()).changes;
				if (e) return e;
			}
			{
				let e = this.#l?.run(Math.max(Math.floor(this.#t * .1), 1)).changes;
				if (e) return e;
			}
			return 0;
		}
		get size() {
			let { total: e } = this.#c.get();
			return e;
		}
		#d(e) {
			return `${e.origin}/${e.path}`;
		}
		#f(e, t = !1) {
			let n = this.#d(e), { headers: r, method: i } = e, a = this.#r.all(n, i);
			if (a.length === 0) return;
			let o = Date.now();
			for (let e of a) {
				if (o >= e.deleteAt && !t) continue;
				let n = !0;
				if (e.vary) {
					let t = JSON.parse(e.vary);
					for (let e in t) if (!c(r[e], t[e])) {
						n = !1;
						break;
					}
				}
				if (n) return e;
			}
		}
	};
	function c(e, t) {
		if (e == null && t == null) return !0;
		if (e == null && t != null || e != null && t == null) return !1;
		if (Array.isArray(e) && Array.isArray(t)) {
			if (e.length !== t.length) return !1;
			for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
			return !0;
		}
		return e === t;
	}
})), dn = /* @__PURE__ */ c$2(((e, t) => {
	let { kConstruct: i } = r(), { kEnumerableProperty: a } = c(), { iteratorMixin: o, isValidHeaderName: s, isValidHeaderValue: l } = O(), { webidl: u } = D(), d = (/* @__PURE__ */ n())(`node:assert`), f = (/* @__PURE__ */ n())(`node:util`);
	function p(e) {
		return e === 10 || e === 13 || e === 9 || e === 32;
	}
	function m(e) {
		let t = 0, n = e.length;
		for (; n > t && p(e.charCodeAt(n - 1));) --n;
		for (; n > t && p(e.charCodeAt(t));) ++t;
		return t === 0 && n === e.length ? e : e.substring(t, n);
	}
	function h(e, t) {
		if (Array.isArray(t)) for (let n = 0; n < t.length; ++n) {
			let r = t[n];
			if (r.length !== 2) throw u.errors.exception({
				header: `Headers constructor`,
				message: `expected name/value pair to be length 2, found ${r.length}.`
			});
			g(e, r[0], r[1]);
		}
		else if (typeof t == `object` && t) {
			let n = Object.keys(t);
			for (let r = 0; r < n.length; ++r) g(e, n[r], t[n[r]]);
		} else throw u.errors.conversionFailed({
			prefix: `Headers constructor`,
			argument: `Argument 1`,
			types: [`sequence<sequence<ByteString>>`, `record<ByteString, ByteString>`]
		});
	}
	function g(e, t, n) {
		if (n = m(n), !s(t)) throw u.errors.invalidArgument({
			prefix: `Headers.append`,
			value: t,
			type: `header name`
		});
		if (!l(n)) throw u.errors.invalidArgument({
			prefix: `Headers.append`,
			value: n,
			type: `header value`
		});
		if (b(e) === `immutable`) throw TypeError(`immutable`);
		return S(e).append(t, n, !1);
	}
	function _(e, t) {
		return e[0] < t[0] ? -1 : 1;
	}
	var v = class e {
		cookies = null;
		sortedMap;
		headersMap;
		constructor(t) {
			t instanceof e ? (this.headersMap = new Map(t.headersMap), this.sortedMap = t.sortedMap, this.cookies = t.cookies === null ? null : [...t.cookies]) : (this.headersMap = new Map(t), this.sortedMap = null);
		}
		contains(e, t) {
			return this.headersMap.has(t ? e : e.toLowerCase());
		}
		clear() {
			this.headersMap.clear(), this.sortedMap = null, this.cookies = null;
		}
		append(e, t, n) {
			this.sortedMap = null;
			let r = n ? e : e.toLowerCase(), i = this.headersMap.get(r);
			if (i) {
				let e = r === `cookie` ? `; ` : `, `;
				this.headersMap.set(r, {
					name: i.name,
					value: `${i.value}${e}${t}`
				});
			} else this.headersMap.set(r, {
				name: e,
				value: t
			});
			r === `set-cookie` && (this.cookies ??= []).push(t);
		}
		set(e, t, n) {
			this.sortedMap = null;
			let r = n ? e : e.toLowerCase();
			r === `set-cookie` && (this.cookies = [t]), this.headersMap.set(r, {
				name: e,
				value: t
			});
		}
		delete(e, t) {
			this.sortedMap = null, t || (e = e.toLowerCase()), e === `set-cookie` && (this.cookies = null), this.headersMap.delete(e);
		}
		get(e, t) {
			return this.headersMap.get(t ? e : e.toLowerCase())?.value ?? null;
		}
		*[Symbol.iterator]() {
			for (let { 0: e, 1: { value: t } } of this.headersMap) yield [e, t];
		}
		get entries() {
			let e = {};
			if (this.headersMap.size !== 0) for (let { name: t, value: n } of this.headersMap.values()) e[t] = n;
			return e;
		}
		rawValues() {
			return this.headersMap.values();
		}
		get entriesList() {
			let e = [];
			if (this.headersMap.size !== 0) for (let { 0: t, 1: { name: n, value: r } } of this.headersMap) if (t === `set-cookie`) for (let t of this.cookies) e.push([n, t]);
			else e.push([n, r]);
			return e;
		}
		toSortedArray() {
			let e = this.headersMap.size, t = Array(e);
			if (e <= 32) {
				if (e === 0) return t;
				let n = this.headersMap[Symbol.iterator](), r = n.next().value;
				t[0] = [r[0], r[1].value], d(r[1].value !== null);
				for (let r = 1, i = 0, a = 0, o = 0, s = 0, c, l; r < e; ++r) {
					for (l = n.next().value, c = t[r] = [l[0], l[1].value], d(c[1] !== null), o = 0, a = r; o < a;) s = o + (a - o >> 1), t[s][0] <= c[0] ? o = s + 1 : a = s;
					if (r !== s) {
						for (i = r; i > o;) t[i] = t[--i];
						t[o] = c;
					}
				}
				/* c8 ignore next 4 */
				if (!n.next().done) throw TypeError(`Unreachable`);
				return t;
			}
			{
				let e = 0;
				for (let { 0: n, 1: { value: r } } of this.headersMap) t[e++] = [n, r], d(r !== null);
				return t.sort(_);
			}
		}
	}, y = class e {
		#e;
		#t;
		constructor(e = void 0) {
			u.util.markAsUncloneable(this), e !== i && (this.#t = new v(), this.#e = `none`, e !== void 0 && (e = u.converters.HeadersInit(e, `Headers constructor`, `init`), h(this, e)));
		}
		append(t, n) {
			u.brandCheck(this, e), u.argumentLengthCheck(arguments, 2, `Headers.append`);
			let r = `Headers.append`;
			return t = u.converters.ByteString(t, r, `name`), n = u.converters.ByteString(n, r, `value`), g(this, t, n);
		}
		delete(t) {
			if (u.brandCheck(this, e), u.argumentLengthCheck(arguments, 1, `Headers.delete`), t = u.converters.ByteString(t, `Headers.delete`, `name`), !s(t)) throw u.errors.invalidArgument({
				prefix: `Headers.delete`,
				value: t,
				type: `header name`
			});
			if (this.#e === `immutable`) throw TypeError(`immutable`);
			this.#t.contains(t, !1) && this.#t.delete(t, !1);
		}
		get(t) {
			u.brandCheck(this, e), u.argumentLengthCheck(arguments, 1, `Headers.get`);
			let n = `Headers.get`;
			if (t = u.converters.ByteString(t, n, `name`), !s(t)) throw u.errors.invalidArgument({
				prefix: n,
				value: t,
				type: `header name`
			});
			return this.#t.get(t, !1);
		}
		has(t) {
			u.brandCheck(this, e), u.argumentLengthCheck(arguments, 1, `Headers.has`);
			let n = `Headers.has`;
			if (t = u.converters.ByteString(t, n, `name`), !s(t)) throw u.errors.invalidArgument({
				prefix: n,
				value: t,
				type: `header name`
			});
			return this.#t.contains(t, !1);
		}
		set(t, n) {
			u.brandCheck(this, e), u.argumentLengthCheck(arguments, 2, `Headers.set`);
			let r = `Headers.set`;
			if (t = u.converters.ByteString(t, r, `name`), n = u.converters.ByteString(n, r, `value`), n = m(n), !s(t)) throw u.errors.invalidArgument({
				prefix: r,
				value: t,
				type: `header name`
			});
			if (!l(n)) throw u.errors.invalidArgument({
				prefix: r,
				value: n,
				type: `header value`
			});
			if (this.#e === `immutable`) throw TypeError(`immutable`);
			this.#t.set(t, n, !1);
		}
		getSetCookie() {
			u.brandCheck(this, e);
			let t = this.#t.cookies;
			return t ? [...t] : [];
		}
		[f.inspect.custom](e, t) {
			return t.depth ??= e, `Headers ${f.formatWithOptions(t, this.#t.entries)}`;
		}
		static getHeadersGuard(e) {
			return e.#e;
		}
		static setHeadersGuard(e, t) {
			e.#e = t;
		}
		static getHeadersList(e) {
			return e.#t;
		}
		static setHeadersList(e, t) {
			e.#t = t;
		}
	};
	let { getHeadersGuard: b, setHeadersGuard: x, getHeadersList: S, setHeadersList: C } = y;
	Reflect.deleteProperty(y, `getHeadersGuard`), Reflect.deleteProperty(y, `setHeadersGuard`), Reflect.deleteProperty(y, `getHeadersList`), Reflect.deleteProperty(y, `setHeadersList`), o(`Headers`, y, function(e) {
		let t = S(e);
		if (!t) return [];
		if (t.sortedMap) return t.sortedMap;
		let n = [], r = t.toSortedArray(), i = t.cookies;
		if (i === null || i.length === 1) return t.sortedMap = r;
		for (let e = 0; e < r.length; ++e) {
			let { 0: t, 1: a } = r[e];
			if (t === `set-cookie`) for (let e = 0; e < i.length; ++e) n.push([t, i[e]]);
			else n.push([t, a]);
		}
		return t.sortedMap = n;
	}, 0, 1), Object.defineProperties(y.prototype, {
		append: a,
		delete: a,
		get: a,
		has: a,
		set: a,
		getSetCookie: a,
		[Symbol.toStringTag]: {
			value: `Headers`,
			configurable: !0
		},
		[f.inspect.custom]: { enumerable: !1 }
	}), u.converters.HeadersInit = function(e, t, n) {
		if (u.util.Type(e) === u.util.Types.OBJECT) {
			let r = Reflect.get(e, Symbol.iterator);
			if (!f.types.isProxy(e) && r === y.prototype.entries) try {
				return S(e).entriesList;
			} catch {}
			return typeof r == `function` ? u.converters[`sequence<sequence<ByteString>>`](e, t, n, r.bind(e)) : u.converters[`record<ByteString, ByteString>`](e, t, n);
		}
		throw u.errors.conversionFailed({
			prefix: `Headers constructor`,
			argument: `Argument 1`,
			types: [`sequence<sequence<ByteString>>`, `record<ByteString, ByteString>`]
		});
	}, t.exports = {
		fill: h,
		compareHeaderName: _,
		Headers: y,
		HeadersList: v,
		getHeadersGuard: b,
		setHeadersGuard: x,
		setHeadersList: C,
		getHeadersList: S
	};
})), er = /* @__PURE__ */ c$2(((e, t) => {
	let { Headers: i, HeadersList: a, fill: o, getHeadersGuard: s, setHeadersGuard: l, setHeadersList: u } = dn(), { extractBody: d, cloneBody: f, mixinBody: p, streamRegistry: m, bodyUnusable: h } = M(), g = c(), _ = (/* @__PURE__ */ n())(`node:util`), { kEnumerableProperty: v } = g, { isValidReasonPhrase: y, isCancelled: b, isAborted: S, isErrorLike: C, environmentSettingsObject: E } = O(), { redirectStatusSet: k, nullBodyStatus: A } = x(), { webidl: j } = D(), { URLSerializer: N } = T(), { kConstruct: P } = r(), F = (/* @__PURE__ */ n())(`node:assert`), { isomorphicEncode: I, serializeJavascriptValueToJSONString: L } = w(), R = new TextEncoder(`utf-8`);
	var z = class e {
		#e;
		#t;
		static error() {
			return J(G(), `immutable`);
		}
		static json(e, t = void 0) {
			j.argumentLengthCheck(arguments, 1, `Response.json`), t !== null && (t = j.converters.ResponseInit(t));
			let n = R.encode(L(e)), r = d(n), i = J(W({}), `response`);
			return q(i, t, {
				body: r[0],
				type: `application/json`
			}), i;
		}
		static redirect(e, t = 302) {
			j.argumentLengthCheck(arguments, 1, `Response.redirect`), e = j.converters.USVString(e), t = j.converters[`unsigned short`](t);
			let n;
			try {
				n = new URL(e, E.settingsObject.baseUrl);
			} catch (t) {
				throw TypeError(`Failed to parse URL from ${e}`, { cause: t });
			}
			if (!k.has(t)) throw RangeError(`Invalid status code ${t}`);
			let r = J(W({}), `immutable`);
			r.#t.status = t;
			let i = I(N(n));
			return r.#t.headersList.append(`location`, i, !0), r;
		}
		constructor(e = null, t = void 0) {
			if (j.util.markAsUncloneable(this), e === P) return;
			e !== null && (e = j.converters.BodyInit(e, `Response`, `body`)), t = j.converters.ResponseInit(t), this.#t = W({}), this.#e = new i(P), l(this.#e, `response`), u(this.#e, this.#t.headersList);
			let n = null;
			if (e != null) {
				let [t, r] = d(e);
				n = {
					body: t,
					type: r
				};
			}
			q(this, t, n);
		}
		get type() {
			return j.brandCheck(this, e), this.#t.type;
		}
		get url() {
			j.brandCheck(this, e);
			let t = this.#t.urlList, n = t[t.length - 1] ?? null;
			return n === null ? `` : N(n, !0);
		}
		get redirected() {
			return j.brandCheck(this, e), this.#t.urlList.length > 1;
		}
		get status() {
			return j.brandCheck(this, e), this.#t.status;
		}
		get ok() {
			return j.brandCheck(this, e), this.#t.status >= 200 && this.#t.status <= 299;
		}
		get statusText() {
			return j.brandCheck(this, e), this.#t.statusText;
		}
		get headers() {
			return j.brandCheck(this, e), this.#e;
		}
		get body() {
			return j.brandCheck(this, e), this.#t.body ? this.#t.body.stream : null;
		}
		get bodyUsed() {
			return j.brandCheck(this, e), !!this.#t.body && g.isDisturbed(this.#t.body.stream);
		}
		clone() {
			if (j.brandCheck(this, e), h(this.#t)) throw j.errors.exception({
				header: `Response.clone`,
				message: `Body has already been consumed.`
			});
			let t = U(this.#t);
			return this.#t.urlList.length !== 0 && this.#t.body?.stream && m.register(this, new WeakRef(this.#t.body.stream)), J(t, s(this.#e));
		}
		[_.inspect.custom](e, t) {
			t.depth === null && (t.depth = 2), t.colors ??= !0;
			let n = {
				status: this.status,
				statusText: this.statusText,
				headers: this.headers,
				body: this.body,
				bodyUsed: this.bodyUsed,
				ok: this.ok,
				redirected: this.redirected,
				type: this.type,
				url: this.url
			};
			return `Response ${_.formatWithOptions(t, n)}`;
		}
		static getResponseHeaders(e) {
			return e.#e;
		}
		static setResponseHeaders(e, t) {
			e.#e = t;
		}
		static getResponseState(e) {
			return e.#t;
		}
		static setResponseState(e, t) {
			e.#t = t;
		}
	};
	let { getResponseHeaders: B, setResponseHeaders: V, getResponseState: H, setResponseState: ee } = z;
	function U(e) {
		if (e.internalResponse) return te(U(e.internalResponse), e.type);
		let t = W({
			...e,
			body: null
		});
		return e.body != null && (t.body = f(e.body)), t;
	}
	function W(e) {
		return {
			aborted: !1,
			rangeRequested: !1,
			timingAllowPassed: !1,
			requestIncludesCredentials: !1,
			type: `default`,
			status: 200,
			timingInfo: null,
			cacheState: ``,
			statusText: ``,
			...e,
			headersList: e?.headersList ? new a(e?.headersList) : new a(),
			urlList: e?.urlList ? [...e.urlList] : []
		};
	}
	function G(e) {
		return W({
			type: `error`,
			status: 0,
			error: C(e) ? e : Error(e && String(e)),
			aborted: e && e.name === `AbortError`
		});
	}
	function K(e, t) {
		return t = {
			internalResponse: e,
			...t
		}, new Proxy(e, {
			get(e, n) {
				return n in t ? t[n] : e[n];
			},
			set(e, n, r) {
				return F(!(n in t)), e[n] = r, !0;
			}
		});
	}
	function te(e, t) {
		if (t === `basic`) return K(e, {
			type: `basic`,
			headersList: e.headersList
		});
		if (t === `cors`) return K(e, {
			type: `cors`,
			headersList: e.headersList
		});
		if (t === `opaque`) return K(e, {
			type: `opaque`,
			urlList: [],
			status: 0,
			statusText: ``,
			body: null
		});
		if (t === `opaqueredirect`) return K(e, {
			type: `opaqueredirect`,
			status: 0,
			statusText: ``,
			headersList: [],
			body: null
		});
		F(!1);
	}
	function q(e, t, n) {
		if (t.status !== null && (t.status < 200 || t.status > 599)) throw RangeError(`init["status"] must be in the range of 200 to 599, inclusive.`);
		if (`statusText` in t && t.statusText != null && !y(String(t.statusText))) throw TypeError(`Invalid statusText`);
		if (`status` in t && t.status != null && (H(e).status = t.status), `statusText` in t && t.statusText != null && (H(e).statusText = t.statusText), `headers` in t && t.headers != null && o(B(e), t.headers), n) {
			if (A.includes(e.status)) throw j.errors.exception({
				header: `Response constructor`,
				message: `Invalid response status code ${e.status}`
			});
			H(e).body = n.body, n.type != null && !H(e).headersList.contains(`content-type`, !0) && H(e).headersList.append(`content-type`, n.type, !0);
		}
	}
	function J(e, t) {
		let n = new z(P);
		ee(n, e);
		let r = new i(P);
		return V(n, r), u(r, e.headersList), l(r, t), e.urlList.length !== 0 && e.body?.stream && m.register(n, new WeakRef(e.body.stream)), n;
	}
	Reflect.deleteProperty(z, `getResponseHeaders`), Reflect.deleteProperty(z, `setResponseHeaders`), Reflect.deleteProperty(z, `getResponseState`), Reflect.deleteProperty(z, `setResponseState`), p(z, H), Object.defineProperties(z.prototype, {
		type: v,
		url: v,
		status: v,
		ok: v,
		redirected: v,
		statusText: v,
		headers: v,
		clone: v,
		body: v,
		bodyUsed: v,
		[Symbol.toStringTag]: {
			value: `Response`,
			configurable: !0
		}
	}), Object.defineProperties(z, {
		json: v,
		redirect: v,
		error: v
	}), j.converters.XMLHttpRequestBodyInit = function(e, t, n) {
		return typeof e == `string` ? j.converters.USVString(e, t, n) : j.is.Blob(e) || j.is.BufferSource(e) || j.is.FormData(e) || j.is.URLSearchParams(e) ? e : j.converters.DOMString(e, t, n);
	}, j.converters.BodyInit = function(e, t, n) {
		return j.is.ReadableStream(e) || e?.[Symbol.asyncIterator] ? e : j.converters.XMLHttpRequestBodyInit(e, t, n);
	}, j.converters.ResponseInit = j.dictionaryConverter([
		{
			key: `status`,
			converter: j.converters[`unsigned short`],
			defaultValue: () => 200
		},
		{
			key: `statusText`,
			converter: j.converters.ByteString,
			defaultValue: () => ``
		},
		{
			key: `headers`,
			converter: j.converters.HeadersInit
		}
	]), j.is.Response = j.util.MakeTypeAssertion(z), t.exports = {
		isNetworkError: function(e) {
			return e.type === `error` && e.status === 0;
		},
		makeNetworkError: G,
		makeResponse: W,
		makeAppropriateNetworkError: function(e, t = null) {
			return F(b(e)), S(e) ? G(Object.assign(new DOMException(`The operation was aborted.`, `AbortError`), { cause: t })) : G(Object.assign(new DOMException(`Request was cancelled.`), { cause: t }));
		},
		filterResponse: te,
		Response: z,
		cloneResponse: U,
		fromInnerResponse: J,
		getResponseState: H
	};
})), tr = /* @__PURE__ */ c$2(((e, t) => {
	let { extractBody: i, mixinBody: a, cloneBody: o, bodyUnusable: s } = M(), { Headers: l, fill: u, HeadersList: d, setHeadersGuard: f, getHeadersGuard: p, setHeadersList: m, getHeadersList: h } = dn(), g = c(), _ = (/* @__PURE__ */ n())(`node:util`), { isValidHTTPToken: v, sameOrigin: y, environmentSettingsObject: b } = O(), { forbiddenMethodsSet: S, corsSafeListedMethodsSet: C, referrerPolicy: w, requestRedirect: E, requestMode: k, requestCredentials: A, requestCache: j, requestDuplex: N } = x(), { kEnumerableProperty: P, normalizedMethodRecordsBase: F, normalizedMethodRecords: I } = g, { webidl: L } = D(), { URLSerializer: R } = T(), { kConstruct: z } = r(), B = (/* @__PURE__ */ n())(`node:assert`), { getMaxListeners: V, setMaxListeners: H, defaultMaxListeners: ee } = (/* @__PURE__ */ n())(`node:events`), U = Symbol(`abortController`), W = new FinalizationRegistry(({ signal: e, abort: t }) => {
		e.removeEventListener(`abort`, t);
	}), G = /* @__PURE__ */ new WeakMap(), K;
	try {
		K = V(new AbortController().signal) > 0;
	} catch {
		K = !1;
	}
	function te(e) {
		return t;
		function t() {
			let n = e.deref();
			if (n !== void 0) {
				W.unregister(t), this.removeEventListener(`abort`, t), n.abort(this.reason);
				let e = G.get(n.signal);
				if (e !== void 0) {
					if (e.size !== 0) {
						for (let t of e) {
							let e = t.deref();
							e !== void 0 && e.abort(this.reason);
						}
						e.clear();
					}
					G.delete(n.signal);
				}
			}
		}
	}
	let q = !1;
	var J = class e {
		#e;
		#t;
		#n;
		#r;
		constructor(e, t = void 0) {
			if (L.util.markAsUncloneable(this), e === z) return;
			L.argumentLengthCheck(arguments, 1, `Request constructor`), e = L.converters.RequestInfo(e), t = L.converters.RequestInit(t);
			let n = null, r = null, a = b.settingsObject.baseUrl, o = null;
			if (typeof e == `string`) {
				this.#t = t.dispatcher;
				let i;
				try {
					i = new URL(e, a);
				} catch (t) {
					throw TypeError(`Failed to parse URL from ` + e, { cause: t });
				}
				if (i.username || i.password) throw TypeError(`Request cannot be constructed from a URL that includes credentials: ` + e);
				n = oe({ urlList: [i] }), r = `cors`;
			} else B(L.is.Request(e)), n = e.#r, o = e.#e, this.#t = t.dispatcher || e.#t;
			let c = b.settingsObject.origin, p = `client`;
			if (n.window?.constructor?.name === `EnvironmentSettingsObject` && y(n.window, c) && (p = n.window), t.window != null) throw TypeError(`'window' option '${p}' must be null`);
			`window` in t && (p = `no-window`), n = oe({
				method: n.method,
				headersList: n.headersList,
				unsafeRequest: n.unsafeRequest,
				client: b.settingsObject,
				window: p,
				priority: n.priority,
				origin: n.origin,
				referrer: n.referrer,
				referrerPolicy: n.referrerPolicy,
				mode: n.mode,
				credentials: n.credentials,
				cache: n.cache,
				redirect: n.redirect,
				integrity: n.integrity,
				keepalive: n.keepalive,
				reloadNavigation: n.reloadNavigation,
				historyNavigation: n.historyNavigation,
				urlList: [...n.urlList]
			});
			let _ = Object.keys(t).length !== 0, x;
			if (_ && (n.mode === `navigate` && (n.mode = `same-origin`), n.reloadNavigation = !1, n.historyNavigation = !1, n.origin = `client`, n.referrer = `client`, n.referrerPolicy = ``, n.url = n.urlList[n.urlList.length - 1], n.urlList = [n.url]), t.referrer !== void 0) {
				let e = t.referrer;
				if (e === ``) n.referrer = `no-referrer`;
				else {
					let t;
					try {
						t = new URL(e, a);
					} catch (t) {
						throw TypeError(`Referrer "${e}" is not a valid URL.`, { cause: t });
					}
					t.protocol === `about:` && t.hostname === `client` || c && !y(t, b.settingsObject.baseUrl) ? n.referrer = `client` : n.referrer = t;
				}
			}
			if (t.referrerPolicy !== void 0 && (n.referrerPolicy = t.referrerPolicy), (x = t.mode === void 0 ? r : t.mode) === `navigate`) throw L.errors.exception({
				header: `Request constructor`,
				message: `invalid request mode navigate.`
			});
			if (x != null && (n.mode = x), t.credentials !== void 0 && (n.credentials = t.credentials), t.cache !== void 0 && (n.cache = t.cache), n.cache === `only-if-cached` && n.mode !== `same-origin`) throw TypeError(`'only-if-cached' can be set only with 'same-origin' mode`);
			if (t.redirect !== void 0 && (n.redirect = t.redirect), t.integrity != null && (n.integrity = String(t.integrity)), t.keepalive !== void 0 && (n.keepalive = !!t.keepalive), t.method !== void 0) {
				let e = t.method, r = I[e];
				if (r !== void 0) n.method = r;
				else {
					if (!v(e)) throw TypeError(`'${e}' is not a valid HTTP method.`);
					let t = e.toUpperCase();
					if (S.has(t)) throw TypeError(`'${e}' HTTP method is unsupported.`);
					e = F[t] ?? e, n.method = e;
				}
				!q && n.method === `patch` && (process.emitWarning("Using `patch` is highly likely to result in a `405 Method Not Allowed`. `PATCH` is much more likely to succeed.", { code: `UNDICI-FETCH-patch` }), q = !0);
			}
			t.signal !== void 0 && (o = t.signal), this.#r = n;
			let w = new AbortController();
			if (this.#e = w.signal, o != null) {
				if (o.aborted) w.abort(o.reason);
				else {
					this[U] = w;
					let e = te(new WeakRef(w));
					K && V(o) === ee && H(1500, o), g.addAbortListener(o, e), W.register(w, {
						signal: o,
						abort: e
					}, e);
				}
			}
			if (this.#n = new l(z), m(this.#n, n.headersList), f(this.#n, `request`), x === `no-cors`) {
				if (!C.has(n.method)) throw TypeError(`'${n.method} is unsupported in no-cors mode.`);
				f(this.#n, `request-no-cors`);
			}
			if (_) {
				let e = h(this.#n), n = t.headers === void 0 ? new d(e) : t.headers;
				if (e.clear(), n instanceof d) {
					for (let { name: t, value: r } of n.rawValues()) e.append(t, r, !1);
					e.cookies = n.cookies;
				} else u(this.#n, n);
			}
			let T = L.is.Request(e) ? e.#r.body : null;
			if ((t.body != null || T != null) && (n.method === `GET` || n.method === `HEAD`)) throw TypeError(`Request with GET/HEAD method cannot have body.`);
			let E = null;
			if (t.body != null) {
				let [e, r] = i(t.body, n.keepalive);
				E = e, r && !h(this.#n).contains(`content-type`, !0) && this.#n.append(`content-type`, r, !0);
			}
			let D = E ?? T;
			if (D != null && D.source == null) {
				if (E != null && t.duplex == null) throw TypeError(`RequestInit: duplex option is required when sending a body.`);
				if (n.mode !== `same-origin` && n.mode !== `cors`) throw TypeError(`If request is made from ReadableStream, mode should be "same-origin" or "cors"`);
				n.useCORSPreflightFlag = !0;
			}
			let O = D;
			if (E == null && T != null) {
				if (s(e.#r)) throw TypeError(`Cannot construct a Request with a Request object that has already been used.`);
				let t = new TransformStream();
				T.stream.pipeThrough(t), O = {
					source: T.source,
					length: T.length,
					stream: t.readable
				};
			}
			this.#r.body = O;
		}
		get method() {
			return L.brandCheck(this, e), this.#r.method;
		}
		get url() {
			return L.brandCheck(this, e), R(this.#r.url);
		}
		get headers() {
			return L.brandCheck(this, e), this.#n;
		}
		get destination() {
			return L.brandCheck(this, e), this.#r.destination;
		}
		get referrer() {
			return L.brandCheck(this, e), this.#r.referrer === `no-referrer` ? `` : this.#r.referrer === `client` ? `about:client` : this.#r.referrer.toString();
		}
		get referrerPolicy() {
			return L.brandCheck(this, e), this.#r.referrerPolicy;
		}
		get mode() {
			return L.brandCheck(this, e), this.#r.mode;
		}
		get credentials() {
			return L.brandCheck(this, e), this.#r.credentials;
		}
		get cache() {
			return L.brandCheck(this, e), this.#r.cache;
		}
		get redirect() {
			return L.brandCheck(this, e), this.#r.redirect;
		}
		get integrity() {
			return L.brandCheck(this, e), this.#r.integrity;
		}
		get keepalive() {
			return L.brandCheck(this, e), this.#r.keepalive;
		}
		get isReloadNavigation() {
			return L.brandCheck(this, e), this.#r.reloadNavigation;
		}
		get isHistoryNavigation() {
			return L.brandCheck(this, e), this.#r.historyNavigation;
		}
		get signal() {
			return L.brandCheck(this, e), this.#e;
		}
		get body() {
			return L.brandCheck(this, e), this.#r.body ? this.#r.body.stream : null;
		}
		get bodyUsed() {
			return L.brandCheck(this, e), !!this.#r.body && g.isDisturbed(this.#r.body.stream);
		}
		get duplex() {
			return L.brandCheck(this, e), `half`;
		}
		clone() {
			if (L.brandCheck(this, e), s(this.#r)) throw TypeError(`unusable`);
			let t = se(this.#r), n = new AbortController();
			if (this.signal.aborted) n.abort(this.signal.reason);
			else {
				let e = G.get(this.signal);
				e === void 0 && (e = /* @__PURE__ */ new Set(), G.set(this.signal, e));
				let t = new WeakRef(n);
				e.add(t), g.addAbortListener(n.signal, te(t));
			}
			return Z(t, this.#t, n.signal, p(this.#n));
		}
		[_.inspect.custom](e, t) {
			t.depth === null && (t.depth = 2), t.colors ??= !0;
			let n = {
				method: this.method,
				url: this.url,
				headers: this.headers,
				destination: this.destination,
				referrer: this.referrer,
				referrerPolicy: this.referrerPolicy,
				mode: this.mode,
				credentials: this.credentials,
				cache: this.cache,
				redirect: this.redirect,
				integrity: this.integrity,
				keepalive: this.keepalive,
				isReloadNavigation: this.isReloadNavigation,
				isHistoryNavigation: this.isHistoryNavigation,
				signal: this.signal
			};
			return `Request ${_.formatWithOptions(t, n)}`;
		}
		static setRequestSignal(e, t) {
			return e.#e = t, e;
		}
		static getRequestDispatcher(e) {
			return e.#t;
		}
		static setRequestDispatcher(e, t) {
			e.#t = t;
		}
		static setRequestHeaders(e, t) {
			e.#n = t;
		}
		static getRequestState(e) {
			return e.#r;
		}
		static setRequestState(e, t) {
			e.#r = t;
		}
	};
	let { setRequestSignal: Y, getRequestDispatcher: ne, setRequestDispatcher: re, setRequestHeaders: ie, getRequestState: ae, setRequestState: X } = J;
	function oe(e) {
		return {
			method: e.method ?? `GET`,
			localURLsOnly: e.localURLsOnly ?? !1,
			unsafeRequest: e.unsafeRequest ?? !1,
			body: e.body ?? null,
			client: e.client ?? null,
			reservedClient: e.reservedClient ?? null,
			replacesClientId: e.replacesClientId ?? ``,
			window: e.window ?? `client`,
			keepalive: e.keepalive ?? !1,
			serviceWorkers: e.serviceWorkers ?? `all`,
			initiator: e.initiator ?? ``,
			destination: e.destination ?? ``,
			priority: e.priority ?? null,
			origin: e.origin ?? `client`,
			policyContainer: e.policyContainer ?? `client`,
			referrer: e.referrer ?? `client`,
			referrerPolicy: e.referrerPolicy ?? ``,
			mode: e.mode ?? `no-cors`,
			useCORSPreflightFlag: e.useCORSPreflightFlag ?? !1,
			credentials: e.credentials ?? `same-origin`,
			useCredentials: e.useCredentials ?? !1,
			cache: e.cache ?? `default`,
			redirect: e.redirect ?? `follow`,
			integrity: e.integrity ?? ``,
			cryptoGraphicsNonceMetadata: e.cryptoGraphicsNonceMetadata ?? ``,
			parserMetadata: e.parserMetadata ?? ``,
			reloadNavigation: e.reloadNavigation ?? !1,
			historyNavigation: e.historyNavigation ?? !1,
			userActivation: e.userActivation ?? !1,
			taintedOrigin: e.taintedOrigin ?? !1,
			redirectCount: e.redirectCount ?? 0,
			responseTainting: e.responseTainting ?? `basic`,
			preventNoCacheCacheControlHeaderModification: e.preventNoCacheCacheControlHeaderModification ?? !1,
			done: e.done ?? !1,
			timingAllowFailed: e.timingAllowFailed ?? !1,
			useURLCredentials: e.useURLCredentials ?? void 0,
			traversableForUserPrompts: e.traversableForUserPrompts ?? `client`,
			urlList: e.urlList,
			url: e.urlList[0],
			headersList: e.headersList ? new d(e.headersList) : new d()
		};
	}
	function se(e) {
		let t = oe({
			...e,
			body: null
		});
		return e.body != null && (t.body = o(e.body)), t;
	}
	function Z(e, t, n, r) {
		let i = new J(z);
		X(i, e), re(i, t), Y(i, n);
		let a = new l(z);
		return ie(i, a), m(a, e.headersList), f(a, r), i;
	}
	Reflect.deleteProperty(J, `setRequestSignal`), Reflect.deleteProperty(J, `getRequestDispatcher`), Reflect.deleteProperty(J, `setRequestDispatcher`), Reflect.deleteProperty(J, `setRequestHeaders`), Reflect.deleteProperty(J, `getRequestState`), Reflect.deleteProperty(J, `setRequestState`), a(J, ae), Object.defineProperties(J.prototype, {
		method: P,
		url: P,
		headers: P,
		redirect: P,
		clone: P,
		signal: P,
		duplex: P,
		destination: P,
		body: P,
		bodyUsed: P,
		isHistoryNavigation: P,
		isReloadNavigation: P,
		keepalive: P,
		integrity: P,
		cache: P,
		credentials: P,
		attribute: P,
		referrerPolicy: P,
		referrer: P,
		mode: P,
		[Symbol.toStringTag]: {
			value: `Request`,
			configurable: !0
		}
	}), L.is.Request = L.util.MakeTypeAssertion(J), L.converters.RequestInfo = function(e) {
		return typeof e == `string` ? L.converters.USVString(e) : L.is.Request(e) ? e : L.converters.USVString(e);
	}, L.converters.RequestInit = L.dictionaryConverter([
		{
			key: `method`,
			converter: L.converters.ByteString
		},
		{
			key: `headers`,
			converter: L.converters.HeadersInit
		},
		{
			key: `body`,
			converter: L.nullableConverter(L.converters.BodyInit)
		},
		{
			key: `referrer`,
			converter: L.converters.USVString
		},
		{
			key: `referrerPolicy`,
			converter: L.converters.DOMString,
			allowedValues: w
		},
		{
			key: `mode`,
			converter: L.converters.DOMString,
			allowedValues: k
		},
		{
			key: `credentials`,
			converter: L.converters.DOMString,
			allowedValues: A
		},
		{
			key: `cache`,
			converter: L.converters.DOMString,
			allowedValues: j
		},
		{
			key: `redirect`,
			converter: L.converters.DOMString,
			allowedValues: E
		},
		{
			key: `integrity`,
			converter: L.converters.DOMString
		},
		{
			key: `keepalive`,
			converter: L.converters.boolean
		},
		{
			key: `signal`,
			converter: L.nullableConverter((e) => L.converters.AbortSignal(e, `RequestInit`, `signal`))
		},
		{
			key: `window`,
			converter: L.converters.any
		},
		{
			key: `duplex`,
			converter: L.converters.DOMString,
			allowedValues: N
		},
		{
			key: `dispatcher`,
			converter: L.converters.any
		},
		{
			key: `priority`,
			converter: L.converters.DOMString,
			allowedValues: [
				`high`,
				`low`,
				`auto`
			],
			defaultValue: () => `auto`
		}
	]), t.exports = {
		Request: J,
		makeRequest: oe,
		fromInnerRequest: Z,
		cloneRequest: se,
		getRequestDispatcher: ne,
		getRequestState: ae
	};
})), nr = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { runtimeFeatures: i } = E(), { asciiLowercase: a } = w(), o = /* @__PURE__ */ new Map([
		[`sha256`, 0],
		[`sha384`, 1],
		[`sha512`, 2]
	]), s;
	if (i.has(`crypto`)) {
		s = (/* @__PURE__ */ n())(`node:crypto`);
		let e = s.getHashes();
		e.length === 0 && o.clear();
		for (let t of o.keys()) e.includes(t) === !1 && o.delete(t);
	} else o.clear();
	let c = Map.prototype.get.bind(o), l = (e) => o.has(a(e)), u = i.has(`crypto`) === !1 || o.size === 0 ? () => !0 : (e, t) => {
		let n = f(t);
		if (n.length === 0) return !0;
		let r = d(n);
		for (let t of r) {
			let n = t.alg, r = t.val;
			if (m(p(n, e), r)) return !0;
		}
		return !1;
	};
	function d(e) {
		let t = [], n = null;
		for (let i of e) {
			if (r(l(i.alg), `Invalid SRI hash algorithm token`), t.length === 0) {
				t.push(i), n = i;
				continue;
			}
			let e = n.alg, a = c(e), o = i.alg, s = c(o);
			s < a || (s > a ? (n = i, t[0] = i, t.length = 1) : t.push(i));
		}
		return t;
	}
	function f(e) {
		let t = [];
		for (let n of e.split(/[\t\n\f\r ]+/)) {
			let e = n.split(`?`, 1)[0], r = ``, i = [e.slice(0, 6), e.slice(7)], o = i[0];
			if (!l(o)) continue;
			i[1] && (r = i[1]);
			let s = {
				alg: a(o),
				val: r
			};
			t.push(s);
		}
		return t;
	}
	let p = (e, t) => s.hash(e, t, `base64`);
	function m(e, t) {
		let n = e.length;
		n !== 0 && e[n - 1] === `=` && --n, n !== 0 && e[n - 1] === `=` && --n;
		let r = t.length;
		if (r !== 0 && t[r - 1] === `=` && --r, r !== 0 && t[r - 1] === `=` && --r, n !== r) return !1;
		for (let r = 0; r < n; ++r) if (!(e[r] === t[r] || e[r] === `+` && t[r] === `-` || e[r] === `/` && t[r] === `_`)) return !1;
		return !0;
	}
	t.exports = {
		applyAlgorithmToBytes: p,
		bytesMatch: u,
		caseSensitiveMatch: m,
		isValidSRIHashAlgorithm: l,
		getStrongestMetadata: d,
		parseMetadata: f
	};
})), rr = /* @__PURE__ */ c$2(((e, t) => {
	let { makeNetworkError: r, makeAppropriateNetworkError: i, filterResponse: a, makeResponse: o, fromInnerResponse: s, getResponseState: l } = er(), { HeadersList: u } = dn(), { Request: d, cloneRequest: f, getRequestDispatcher: p, getRequestState: m } = tr(), h = (/* @__PURE__ */ n())(`node:zlib`), { makePolicyContainer: g, clonePolicyContainer: _, requestBadPort: v, TAOCheck: y, appendRequestOriginHeader: b, responseLocationURL: S, requestCurrentURL: C, setRequestReferrerPolicyOnRedirect: k, tryUpgradeRequestToAPotentiallyTrustworthyURL: A, createOpaqueTimingInfo: N, appendFetchMetadata: P, corsCheck: F, crossOriginResourcePolicyCheck: I, determineRequestsReferrer: L, coarsenedSharedCurrentTime: R, sameOrigin: z, isCancelled: B, isAborted: V, isErrorLike: H, fullyReadBody: ee, readableStreamClose: U, urlIsLocal: W, urlIsHttpHttpsScheme: G, urlHasHttpsScheme: K, clampAndCoarsenConnectionTimingInfo: te, simpleRangeHeaderValue: q, buildContentRange: J, createInflate: Y, extractMimeType: ne, hasAuthenticationEntry: re, includesCredentials: ie, isTraversableNavigable: ae } = O(), X = (/* @__PURE__ */ n())(`node:assert`), { safelyExtractBody: oe, extractBody: se } = M(), { redirectStatusSet: Z, nullBodyStatus: Q, safeMethodsSet: ce, requestBodyHeader: le, subresourceSet: ue } = x(), de = (/* @__PURE__ */ n())(`node:events`), { Readable: et, pipeline: tt, finished: nt, isErrored: rt, isReadable: $ } = (/* @__PURE__ */ n())(`node:stream`), { addAbortListener: at, bufferToLowerCasedHeaderName: ot } = c(), { dataURLProcessor: st, serializeAMimeType: ct, minimizeSupportedMimeType: lt } = T(), { getGlobalDispatcher: ut } = it(), { webidl: dt } = D(), { STATUS_CODES: en } = (/* @__PURE__ */ n())(`node:http`), { bytesMatch: tn } = nr(), { createDeferredPromise: nn } = j(), { isomorphicEncode: rn } = w(), { runtimeFeatures: an } = E(), on = an.has(`zstd`), sn = [`GET`, `HEAD`], cn = typeof __UNDICI_IS_NODE__ < `u` || typeof esbuildDetection < `u` ? `node` : `undici`, ln;
	var un = class extends de {
		constructor(e) {
			super(), this.dispatcher = e, this.connection = null, this.dump = !1, this.state = `ongoing`;
		}
		terminate(e) {
			this.state === `ongoing` && (this.state = `terminated`, this.connection?.destroy(e), this.emit(`terminated`, e));
		}
		abort(e) {
			this.state === `ongoing` && (this.state = `aborted`, e ||= new DOMException(`The operation was aborted.`, `AbortError`), this.serializedAbortReason = e, this.connection?.destroy(e), this.emit(`terminated`, e));
		}
	};
	function rr(e) {
		ir(e, `fetch`);
	}
	function ir(e, t = `other`) {
		if (e.type === `error` && e.aborted || !e.urlList?.length) return;
		let n = e.urlList[0], r = e.timingInfo, i = e.cacheState;
		G(n) && r !== null && (e.timingAllowPassed || (r = N({ startTime: r.startTime }), i = ``), r.endTime = R(), e.timingInfo = r, ar(r, n.href, t, globalThis, i, ``, e.status));
	}
	let ar = performance.markResourceTiming;
	function or(e, t, n, r, i) {
		if (e && e.reject(r), t.body?.stream != null && $(t.body.stream) && t.body.stream.cancel(r).catch((e) => {
			if (e.code !== `ERR_INVALID_STATE`) throw e;
		}), n == null) return;
		let a = l(n);
		a.body?.stream != null && $(a.body.stream) && i.error(r);
	}
	function sr({ request: e, processRequestBodyChunkLength: t, processRequestEndOfBody: n, processResponse: r, processResponseEndOfBody: i, processResponseConsumeBody: a, useParallelQueue: o = !1, dispatcher: s = ut(), requestObject: c = null }) {
		X(s);
		let l = null, u = !1;
		e.client != null && (l = e.client.globalObject, u = e.client.crossOriginIsolatedCapability);
		let d = R(u), f = N({ startTime: d }), p = {
			controller: new un(s),
			request: e,
			timingInfo: f,
			processRequestBodyChunkLength: t,
			processRequestEndOfBody: n,
			processResponse: r,
			processResponseConsumeBody: a,
			processResponseEndOfBody: i,
			taskDestination: l,
			crossOriginIsolatedCapability: u,
			requestObject: c
		};
		return X(!e.body || e.body.stream), e.window === `client` && (e.window = e.client?.globalObject?.constructor?.name === `Window` ? e.client : `no-window`), e.origin === `client` && (e.origin = e.client.origin), e.policyContainer === `client` && (e.policyContainer = e.client == null ? g() : _(e.client.policyContainer)), e.headersList.contains(`accept`, !0) || e.headersList.append(`accept`, `*/*`, !0), e.headersList.contains(`accept-language`, !0) || e.headersList.append(`accept-language`, `*`, !0), e.priority, ue.has(e.destination), cr(p, !1), p.controller;
	}
	async function cr(e, t) {
		try {
			let n = e.request, i = null;
			if (n.localURLsOnly && !W(C(n)) && (i = r(`local URLs only`)), A(n), v(n) === `blocked` && (i = r(`bad port`)), n.referrerPolicy === `` && (n.referrerPolicy = n.policyContainer.referrerPolicy), n.referrer !== `no-referrer` && (n.referrer = L(n)), i === null) {
				let t = C(n);
				z(t, n.url) && n.responseTainting === `basic` || t.protocol === `data:` || n.mode === `navigate` || n.mode === `websocket` ? (n.responseTainting = `basic`, i = await lr(e)) : n.mode === `same-origin` ? i = r(`request mode cannot be "same-origin"`) : n.mode === `no-cors` ? n.redirect === `follow` ? (n.responseTainting = `opaque`, i = await lr(e)) : i = r(`redirect mode cannot be "follow" for "no-cors" request`) : G(C(n)) ? (n.responseTainting = `cors`, i = await ei(e)) : i = r(`URL scheme must be a HTTP(S) scheme`);
			}
			if (t) return i;
			i.status !== 0 && !i.internalResponse && (n.responseTainting, n.responseTainting === `basic` ? i = a(i, `basic`) : n.responseTainting === `cors` ? i = a(i, `cors`) : n.responseTainting === `opaque` ? i = a(i, `opaque`) : X(!1));
			let o = i.status === 0 ? i : i.internalResponse;
			if (o.urlList.length === 0 && o.urlList.push(...n.urlList), n.timingAllowFailed || (i.timingAllowPassed = !0), i.type === `opaque` && o.status === 206 && o.rangeRequested && !n.headers.contains(`range`, !0) && (i = o = r()), i.status !== 0 && (n.method === `HEAD` || n.method === `CONNECT` || Q.includes(o.status)) && (o.body = null, e.controller.dump = !0), n.integrity) {
				let t = (t) => dr(e, r(t));
				if (n.responseTainting === `opaque` || i.body == null) {
					t(i.error);
					return;
				}
				ee(i.body, (r) => {
					tn(r, n.integrity) ? (i.body = oe(r)[0], dr(e, i)) : t(`integrity mismatch`);
				}, t);
			} else dr(e, i);
		} catch (t) {
			e.controller.terminate(t);
		}
	}
	function lr(e) {
		if (B(e) && e.request.redirectCount === 0) return Promise.resolve(i(e));
		let { request: t } = e, { protocol: a } = C(t);
		switch (a) {
			case `about:`: return Promise.resolve(r(`about scheme is not supported`));
			case `blob:`: {
				ln ||= (/* @__PURE__ */ n())(`node:buffer`).resolveObjectURL;
				let e = C(t);
				if (e.search.length !== 0) return Promise.resolve(r(`NetworkError when attempting to fetch resource.`));
				let i = ln(e.toString());
				if (t.method !== `GET` || !dt.is.Blob(i)) return Promise.resolve(r(`invalid method`));
				let a = o(), s = i.size, c = rn(`${s}`), l = i.type;
				if (t.headersList.contains(`range`, !0)) {
					a.rangeRequested = !0;
					let e = t.headersList.get(`range`, !0), n = q(e, !0);
					if (n === `failure`) return Promise.resolve(r(`failed to fetch the data URL`));
					let { rangeStartValue: o, rangeEndValue: c } = n;
					if (o === null) o = s - c, c = o + c - 1;
					else {
						if (o >= s) return Promise.resolve(r(`Range start is greater than the blob's size.`));
						(c === null || c >= s) && (c = s - 1);
					}
					let u = i.slice(o, c + 1, l);
					a.body = se(u)[0];
					let d = rn(`${u.size}`), f = J(o, c, s);
					a.status = 206, a.statusText = `Partial Content`, a.headersList.set(`content-length`, d, !0), a.headersList.set(`content-type`, l, !0), a.headersList.set(`content-range`, f, !0);
				} else {
					let e = se(i);
					a.statusText = `OK`, a.body = e[0], a.headersList.set(`content-length`, c, !0), a.headersList.set(`content-type`, l, !0);
				}
				return Promise.resolve(a);
			}
			case `data:`: {
				let e = C(t), n = st(e);
				if (n === `failure`) return Promise.resolve(r(`failed to fetch the data URL`));
				let i = ct(n.mimeType);
				return Promise.resolve(o({
					statusText: `OK`,
					headersList: [[`content-type`, {
						name: `Content-Type`,
						value: i
					}]],
					body: oe(n.body)[0]
				}));
			}
			case `file:`: return Promise.resolve(r(`not implemented... yet...`));
			case `http:`:
			case `https:`: return ei(e).catch((e) => r(e));
			default: return Promise.resolve(r(`unknown scheme`));
		}
	}
	function ur(e, t) {
		e.request.done = !0, e.processResponseDone != null && queueMicrotask(() => e.processResponseDone(t));
	}
	function dr(e, t) {
		let n = e.timingInfo, r = () => {
			let r = Date.now();
			e.request.destination === `document` && (e.controller.fullTimingInfo = n), e.controller.reportTimingSteps = () => {
				if (!G(e.request.url)) return;
				n.endTime = r;
				let i = t.cacheState, a = t.bodyInfo;
				t.timingAllowPassed || (n = N(n), i = ``);
				let o = 0;
				if (e.request.mode !== `navigate` || !t.hasCrossOriginRedirects) {
					o = t.status;
					let e = ne(t.headersList);
					e !== `failure` && (a.contentType = lt(e));
				}
				e.request.initiatorType != null && ar(n, e.request.url.href, e.request.initiatorType, globalThis, i, a, o);
			};
			let i = () => {
				e.request.done = !0, e.processResponseEndOfBody != null && queueMicrotask(() => e.processResponseEndOfBody(t)), e.request.initiatorType != null && e.controller.reportTimingSteps();
			};
			queueMicrotask(() => i());
		};
		e.processResponse != null && queueMicrotask(() => {
			e.processResponse(t), e.processResponse = null;
		});
		let i = t.type === `error` ? t : t.internalResponse ?? t;
		i.body == null ? r() : nt(i.body.stream, () => {
			r();
		});
	}
	async function ei(e) {
		let t = e.request, n = null, i = null, a = e.timingInfo;
		if (t.serviceWorkers, n === null) {
			if (t.redirect === `follow` && (t.serviceWorkers = `none`), i = n = await ti(e), t.responseTainting === `cors` && F(t, n) === `failure`) return r(`cors failure`);
			y(t, n) === `failure` && (t.timingAllowFailed = !0);
		}
		return (t.responseTainting === `opaque` || n.type === `opaque`) && I(t.origin, t.client, t.destination, i) === `blocked` ? r(`blocked`) : (Z.has(i.status) && (t.redirect !== `manual` && e.controller.connection.destroy(void 0, !1), t.redirect === `error` ? n = r(`unexpected redirect`) : t.redirect === `manual` ? n = i : t.redirect === `follow` ? n = await function(e, t) {
			let n = e.request, i = t.internalResponse ? t.internalResponse : t, a;
			try {
				if ((a = S(i, C(n).hash)) == null) return t;
			} catch (e) {
				return Promise.resolve(r(e));
			}
			if (!G(a)) return Promise.resolve(r(`URL scheme must be a HTTP(S) scheme`));
			if (n.redirectCount === 20) return Promise.resolve(r(`redirect count exceeded`));
			if (n.redirectCount += 1, n.mode === `cors` && (a.username || a.password) && !z(n, a)) return Promise.resolve(r(`cross origin not allowed for request mode "cors"`));
			if (n.responseTainting === `cors` && (a.username || a.password)) return Promise.resolve(r(`URL cannot contain credentials for request mode "cors"`));
			if (i.status !== 303 && n.body != null && n.body.source == null) return Promise.resolve(r());
			if ([301, 302].includes(i.status) && n.method === `POST` || i.status === 303 && !sn.includes(n.method)) {
				n.method = `GET`, n.body = null;
				for (let e of le) n.headersList.delete(e);
			}
			z(C(n), a) || (n.headersList.delete(`authorization`, !0), n.headersList.delete(`proxy-authorization`, !0), n.headersList.delete(`cookie`, !0), n.headersList.delete(`host`, !0)), n.body != null && (X(n.body.source != null), n.body = oe(n.body.source)[0]);
			let o = e.timingInfo;
			return o.redirectEndTime = o.postRedirectStartTime = R(e.crossOriginIsolatedCapability), o.redirectStartTime === 0 && (o.redirectStartTime = o.startTime), n.urlList.push(a), k(n, i), cr(e, !0);
		}(e, n) : X(!1)), n.timingInfo = a, n);
	}
	async function ti(e, t = !1, n = !1) {
		let a = e.request, o = null, s = null, c = null;
		a.window === `no-window` && a.redirect === `error` ? (o = e, s = a) : (s = f(a), o = { ...e }, o.request = s);
		let l = a.credentials === `include` || a.credentials === `same-origin` && a.responseTainting === `basic`, u = s.body ? s.body.length : null, d = null;
		if (s.body == null && [`POST`, `PUT`].includes(s.method) && (d = `0`), u != null && (d = rn(`${u}`)), d != null && !s.headersList.contains(`content-length`, !0) && s.headersList.append(`content-length`, d, !0), u != null && s.keepalive, dt.is.URL(s.referrer) && s.headersList.append(`referer`, rn(s.referrer.href), !0), b(s), P(s), s.headersList.contains(`user-agent`, !0) || s.headersList.append(`user-agent`, cn, !0), s.cache === "default" && (s.headersList.contains(`if-modified-since`, !0) || s.headersList.contains(`if-none-match`, !0) || s.headersList.contains(`if-unmodified-since`, !0) || s.headersList.contains(`if-match`, !0) || s.headersList.contains(`if-range`, !0)) && (s.cache = `no-store`), s.cache === `no-cache` && !s.preventNoCacheCacheControlHeaderModification && !s.headersList.contains(`cache-control`, !0) && s.headersList.append(`cache-control`, `max-age=0`, !0), (s.cache === `no-store` || s.cache === `reload`) && (s.headersList.contains(`pragma`, !0) || s.headersList.append(`pragma`, `no-cache`, !0), s.headersList.contains(`cache-control`, !0) || s.headersList.append(`cache-control`, `no-cache`, !0)), s.headersList.contains(`range`, !0) && s.headersList.append(`accept-encoding`, `identity`, !0), s.headersList.contains(`accept-encoding`, !0) || (K(C(s)) ? s.headersList.append(`accept-encoding`, `br, gzip, deflate`, !0) : s.headersList.append(`accept-encoding`, `gzip, deflate`, !0)), s.headersList.delete(`host`, !0), l && !s.headersList.contains(`authorization`, !0)) {
			let e = null;
			if ((!re(s) || s.useURLCredentials !== void 0 && ie(C(s))) && ie(C(s)) && t) {
				let { username: t, password: n } = C(s);
				e = `Basic ${Buffer.from(`${t}:${n}`).toString(`base64`)}`;
			}
			e !== null && s.headersList.append(`Authorization`, e, !1);
		}
		if (s.cache = `no-store`, s.cache !== `no-store` && s.cache, c == null) {
			if (s.cache === `only-if-cached`) return r(`only if cached`);
			let e = await ni(o, l, n);
			!ce.has(s.method) && e.status >= 200 && e.status, c ??= e;
		}
		if (c.urlList = [...s.urlList], s.headersList.contains(`range`, !0) && (c.rangeRequested = !0), c.requestIncludesCredentials = l, c.status === 401 && s.responseTainting !== `cors` && l && (a.useURLCredentials !== void 0 || ae(a.traversableForUserPrompts))) {
			if (a.body != null) {
				if (a.body.source == null) return c;
				a.body = oe(a.body.source)[0];
			}
			if (a.useURLCredentials === void 0 || t) return B(e) ? i(e) : c;
			e.controller.connection.destroy(), c = await ti(e, !0);
		}
		if (c.status === 407) return a.window === `no-window` ? r() : B(e) ? i(e) : r(`proxy authentication required`);
		if (c.status === 421 && !n && (a.body == null || a.body.source != null)) {
			if (B(e)) return i(e);
			e.controller.connection.destroy(), c = await ti(e, t, !0);
		}
		return c;
	}
	async function ni(e, t = !1, n = !1) {
		X(!e.controller.connection || e.controller.connection.destroyed), e.controller.connection = {
			abort: null,
			destroyed: !1,
			destroy(e, t = !0) {
				this.destroyed || (this.destroyed = !0, t && this.abort?.(e ?? new DOMException(`The operation was aborted.`, `AbortError`)));
			}
		};
		let a = e.request, s = null, c = e.timingInfo;
		a.cache = `no-store`, a.mode;
		let l = null;
		if (a.body == null && e.processRequestEndOfBody) queueMicrotask(() => e.processRequestEndOfBody());
		else if (a.body != null) {
			let t = async function* (t) {
				B(e) || (yield t, e.processRequestBodyChunkLength?.(t.byteLength));
			}, n = () => {
				B(e) || e.processRequestEndOfBody && e.processRequestEndOfBody();
			}, r = (t) => {
				B(e) || (t.name === `AbortError` ? e.controller.abort() : e.controller.terminate(t));
			};
			l = (async function* () {
				try {
					for await (let e of a.body.stream) yield* t(e);
					n();
				} catch (e) {
					r(e);
				}
			})();
		}
		try {
			let { body: t, status: n, statusText: r, headersList: i, socket: a } = await f({ body: l });
			if (a) s = o({
				status: n,
				statusText: r,
				headersList: i,
				socket: a
			});
			else {
				let a = t[Symbol.asyncIterator]();
				e.controller.next = () => a.next(), s = o({
					status: n,
					statusText: r,
					headersList: i
				});
			}
		} catch (t) {
			return t.name === `AbortError` ? (e.controller.connection.destroy(), i(e, t)) : r(t);
		}
		let d = new ReadableStream({
			start(t) {
				e.controller.controller = t;
			},
			pull: () => e.controller.resume(),
			cancel: (t) => {
				B(e) || e.controller.abort(t);
			},
			type: `bytes`
		});
		return s.body = {
			stream: d,
			source: null,
			length: null
		}, e.controller.resume || e.controller.on(`terminated`, function(t) {
			V(e) ? (s.aborted = !0, $(d) && e.controller.controller.error(e.controller.serializedAbortReason)) : $(d) && e.controller.controller.error(TypeError(`terminated`, { cause: H(t) ? t : void 0 })), e.controller.connection.destroy();
		}), e.controller.resume = async () => {
			for (;;) {
				let t, n;
				try {
					let { done: n, value: r } = await e.controller.next();
					if (V(e)) break;
					t = n ? void 0 : r;
				} catch (r) {
					e.controller.ended && !c.encodedBodySize ? t = void 0 : (t = r, n = !0);
				}
				if (t === void 0) {
					U(e.controller.controller), ur(e, s);
					return;
				}
				if (c.decodedBodySize += t?.byteLength ?? 0, n) {
					e.controller.terminate(t);
					return;
				}
				let r = new Uint8Array(t);
				if (r.byteLength && e.controller.controller.enqueue(r), rt(d)) {
					e.controller.terminate();
					return;
				}
				if (e.controller.controller.desiredSize <= 0) return;
			}
		}, s;
		function f({ body: t }) {
			let n = C(a), r = e.controller.dispatcher, i = n.pathname + n.search, o = n.search.length === 0 && n.href[n.href.length - n.hash.length - 1] === `?`;
			return new Promise((s, l) => r.dispatch({
				path: o ? `${i}?` : i,
				origin: n.origin,
				method: a.method,
				body: r.isMockActive ? a.body && (a.body.source || a.body.stream) : t,
				headers: a.headersList.entries,
				maxRedirections: 0,
				upgrade: a.mode === `websocket` ? `websocket` : void 0
			}, {
				body: null,
				abort: null,
				onConnect(t) {
					let { connection: n } = e.controller;
					c.finalConnectionTimingInfo = te(void 0, c.postRedirectStartTime, e.crossOriginIsolatedCapability), n.destroyed ? t(new DOMException(`The operation was aborted.`, `AbortError`)) : (e.controller.on(`terminated`, t), this.abort = n.abort = t), c.finalNetworkRequestStartTime = R(e.crossOriginIsolatedCapability);
				},
				onResponseStarted() {
					c.finalNetworkResponseStartTime = R(e.crossOriginIsolatedCapability);
				},
				onHeaders(e, t, n, r) {
					if (e < 200) return !1;
					let i = new u();
					for (let e = 0; e < t.length; e += 2) {
						let n = ot(t[e]), r = t[e + 1];
						if (Array.isArray(r) && !Buffer.isBuffer(t[e + 1])) for (let e of r) i.append(n, e.toString(`latin1`), !0);
						else i.append(n, r.toString(`latin1`), !0);
					}
					let o = i.get(`location`, !0) && a.redirect === `follow` && Z.has(e), c = [];
					if (a.method !== `HEAD` && a.method !== `CONNECT` && !Q.includes(e) && !o) {
						let e = i.get(`content-encoding`, !0), t = e ? e.toLowerCase().split(`,`) : [];
						if (t.length > 5) return this.abort(/* @__PURE__ */ Error(`too many content-encodings in response: ${t.length}, maximum allowed is 5`)), !0;
						for (let e = t.length - 1; e >= 0; --e) {
							let n = t[e].trim();
							if (n === `x-gzip` || n === `gzip`) c.push(h.createGunzip({
								flush: h.constants.Z_SYNC_FLUSH,
								finishFlush: h.constants.Z_SYNC_FLUSH
							}));
							else if (n === `deflate`) c.push(Y({
								flush: h.constants.Z_SYNC_FLUSH,
								finishFlush: h.constants.Z_SYNC_FLUSH
							}));
							else if (n === `br`) c.push(h.createBrotliDecompress({
								flush: h.constants.BROTLI_OPERATION_FLUSH,
								finishFlush: h.constants.BROTLI_OPERATION_FLUSH
							}));
							else if (n === `zstd` && on) c.push(h.createZstdDecompress({
								flush: h.constants.ZSTD_e_continue,
								finishFlush: h.constants.ZSTD_e_end
							}));
							else {
								c.length = 0;
								break;
							}
						}
					}
					this.body = new et({ read: n });
					let l = this.onError.bind(this);
					return s({
						status: e,
						statusText: r,
						headersList: i,
						body: c.length ? tt(this.body, ...c, (e) => {
							e && this.onError(e);
						}).on(`error`, l) : this.body.on(`error`, l)
					}), !0;
				},
				onData(t) {
					return e.controller.dump ? void 0 : (c.encodedBodySize += t.byteLength, this.body.push(t));
				},
				onComplete() {
					this.abort && e.controller.off(`terminated`, this.abort), e.controller.ended = !0, this.body.push(null);
				},
				onError(t) {
					this.abort && e.controller.off(`terminated`, this.abort), this.body?.destroy(t), e.controller.terminate(t), l(t);
				},
				onRequestUpgrade(e, t, n, r) {
					if (r.session != null && t !== 200 || r.session == null && t !== 101) return !1;
					let i = new u();
					for (let [e, t] of Object.entries(n)) {
						if (t == null) continue;
						let n = e.toLowerCase();
						if (Array.isArray(t)) for (let e of t) i.append(n, String(e), !0);
						else i.append(n, String(t), !0);
					}
					return s({
						status: t,
						statusText: en[t],
						headersList: i,
						socket: r
					}), !0;
				},
				onUpgrade(e, t, n) {
					if (n.session != null && e !== 200 || n.session == null && e !== 101) return !1;
					let r = new u();
					for (let e = 0; e < t.length; e += 2) {
						let n = ot(t[e]), i = t[e + 1];
						if (Array.isArray(i) && !Buffer.isBuffer(t[e + 1])) for (let e of i) r.append(n, e.toString(`latin1`), !0);
						else r.append(n, i.toString(`latin1`), !0);
					}
					return s({
						status: e,
						statusText: en[e],
						headersList: r,
						socket: n
					}), !0;
				}
			}));
		}
	}
	t.exports = {
		fetch: function(e, t = void 0) {
			dt.argumentLengthCheck(arguments, 1, `globalThis.fetch`);
			let n = nn(), r;
			try {
				r = new d(e, t);
			} catch (e) {
				return n.reject(e), n.promise;
			}
			let i = m(r);
			if (r.signal.aborted) return or(n, i, null, r.signal.reason, null), n.promise;
			i.client.globalObject?.constructor?.name === `ServiceWorkerGlobalScope` && (i.serviceWorkers = `none`);
			let a = null, o = !1, c = null;
			return at(r.signal, () => {
				o = !0, X(c != null), c.abort(r.signal.reason);
				let e = a?.deref();
				or(n, i, e, r.signal.reason, c.controller);
			}), c = sr({
				request: i,
				processResponseEndOfBody: rr,
				processResponse: (e) => {
					o || (e.aborted ? or(n, i, a, c.serializedAbortReason, c.controller) : e.type === `error` ? n.reject(TypeError(`fetch failed`, { cause: e.error })) : (a = new WeakRef(s(e, `immutable`)), n.resolve(a.deref()), n = null));
				},
				dispatcher: p(r),
				requestObject: r
			}), n.promise;
		},
		Fetch: un,
		fetching: sr,
		finalizeAndReportTiming: ir
	};
})), ir = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:assert`), { URLSerializer: i } = T(), { isValidHeaderName: a } = O();
	t.exports = {
		urlEquals: function(e, t, n = !1) {
			return i(e, n) === i(t, n);
		},
		getFieldValues: function(e) {
			r(e !== null);
			let t = [];
			for (let n of e.split(`,`)) n = n.trim(), a(n) && t.push(n);
			return t;
		}
	};
})), ar = /* @__PURE__ */ c$2(((e, t) => {
	let i = (/* @__PURE__ */ n())(`node:assert`), { kConstruct: a } = r(), { urlEquals: o, getFieldValues: s } = ir(), { kEnumerableProperty: l, isDisturbed: u } = c(), { webidl: d } = D(), { cloneResponse: f, fromInnerResponse: p, getResponseState: m } = er(), { Request: h, fromInnerRequest: g, getRequestState: _ } = tr(), { fetching: v } = rr(), { urlIsHttpHttpsScheme: y, readAllBytes: b } = O(), { createDeferredPromise: x } = j();
	var S = class e {
		#e;
		constructor() {
			arguments[0] !== a && d.illegalConstructor(), d.util.markAsUncloneable(this), this.#e = arguments[1];
		}
		async match(t, n = {}) {
			d.brandCheck(this, e);
			let r = `Cache.match`;
			d.argumentLengthCheck(arguments, 1, r), t = d.converters.RequestInfo(t), n = d.converters.CacheQueryOptions(n, r, `options`);
			let i = this.#i(t, n, 1);
			if (i.length !== 0) return i[0];
		}
		async matchAll(t = void 0, n = {}) {
			return d.brandCheck(this, e), t !== void 0 && (t = d.converters.RequestInfo(t)), n = d.converters.CacheQueryOptions(n, `Cache.matchAll`, `options`), this.#i(t, n);
		}
		async add(t) {
			d.brandCheck(this, e), d.argumentLengthCheck(arguments, 1, `Cache.add`), t = d.converters.RequestInfo(t);
			let n = [t];
			return await this.addAll(n);
		}
		async addAll(t) {
			d.brandCheck(this, e);
			let n = `Cache.addAll`;
			d.argumentLengthCheck(arguments, 1, n);
			let r = [], i = [];
			for (let e of t) {
				if (e === void 0) throw d.errors.conversionFailed({
					prefix: n,
					argument: `Argument 1`,
					types: [`undefined is not allowed`]
				});
				if (typeof (e = d.converters.RequestInfo(e)) == `string`) continue;
				let t = _(e);
				if (!y(t.url) || t.method !== `GET`) throw d.errors.exception({
					header: n,
					message: `Expected http/s scheme when method is not GET.`
				});
			}
			let a = [];
			for (let e of t) {
				let t = _(new h(e));
				if (!y(t.url)) throw d.errors.exception({
					header: n,
					message: `Expected http/s scheme.`
				});
				t.initiator = `fetch`, t.destination = `subresource`, i.push(t);
				let o = x();
				a.push(v({
					request: t,
					processResponse(e) {
						if (e.type === `error` || e.status === 206 || e.status < 200 || e.status > 299) o.reject(d.errors.exception({
							header: `Cache.addAll`,
							message: `Received an invalid status code or the request failed.`
						}));
						else if (e.headersList.contains(`vary`)) {
							let t = s(e.headersList.get(`vary`));
							for (let e of t) if (e === `*`) {
								o.reject(d.errors.exception({
									header: `Cache.addAll`,
									message: `invalid vary field value`
								}));
								for (let e of a) e.abort();
								return;
							}
						}
					},
					processResponseEndOfBody(e) {
						e.aborted ? o.reject(new DOMException(`aborted`, `AbortError`)) : o.resolve(e);
					}
				})), r.push(o.promise);
			}
			let o = await Promise.all(r), c = [], l = 0;
			for (let e of o) {
				let t = {
					type: `put`,
					request: i[l],
					response: e
				};
				c.push(t), l++;
			}
			let u = x(), f = null;
			try {
				this.#t(c);
			} catch (e) {
				f = e;
			}
			return queueMicrotask(() => {
				f === null ? u.resolve(void 0) : u.reject(f);
			}), u.promise;
		}
		async put(t, n) {
			d.brandCheck(this, e);
			let r = `Cache.put`;
			d.argumentLengthCheck(arguments, 2, r), t = d.converters.RequestInfo(t), n = d.converters.Response(n, r, `response`);
			let i = null;
			if (i = d.is.Request(t) ? _(t) : _(new h(t)), !y(i.url) || i.method !== `GET`) throw d.errors.exception({
				header: r,
				message: `Expected an http/s scheme when method is not GET`
			});
			let a = m(n);
			if (a.status === 206) throw d.errors.exception({
				header: r,
				message: `Got 206 status`
			});
			if (a.headersList.contains(`vary`)) {
				let e = s(a.headersList.get(`vary`));
				for (let t of e) if (t === `*`) throw d.errors.exception({
					header: r,
					message: `Got * vary field value`
				});
			}
			if (a.body && (u(a.body.stream) || a.body.stream.locked)) throw d.errors.exception({
				header: r,
				message: `Response body is locked or disturbed`
			});
			let o = f(a), c = x();
			if (a.body != null) {
				let e = a.body.stream.getReader();
				b(e, c.resolve, c.reject);
			} else c.resolve(void 0);
			let l = [], p = {
				type: `put`,
				request: i,
				response: o
			};
			l.push(p);
			let g = await c.promise;
			o.body != null && (o.body.source = g);
			let v = x(), S = null;
			try {
				this.#t(l);
			} catch (e) {
				S = e;
			}
			return queueMicrotask(() => {
				S === null ? v.resolve() : v.reject(S);
			}), v.promise;
		}
		async delete(t, n = {}) {
			d.brandCheck(this, e);
			let r = `Cache.delete`;
			d.argumentLengthCheck(arguments, 1, r), t = d.converters.RequestInfo(t), n = d.converters.CacheQueryOptions(n, r, `options`);
			let a = null;
			if (d.is.Request(t)) {
				if ((a = _(t)).method !== `GET` && !n.ignoreMethod) return !1;
			} else i(typeof t == `string`), a = _(new h(t));
			let o = [], s = {
				type: `delete`,
				request: a,
				options: n
			};
			o.push(s);
			let c = x(), l = null, u;
			try {
				u = this.#t(o);
			} catch (e) {
				l = e;
			}
			return queueMicrotask(() => {
				l === null ? c.resolve(!!u?.length) : c.reject(l);
			}), c.promise;
		}
		async keys(t = void 0, n = {}) {
			d.brandCheck(this, e), t !== void 0 && (t = d.converters.RequestInfo(t)), n = d.converters.CacheQueryOptions(n, `Cache.keys`, `options`);
			let r = null;
			if (t !== void 0) {
				if (d.is.Request(t)) {
					if ((r = _(t)).method !== `GET` && !n.ignoreMethod) return [];
				} else typeof t == `string` && (r = _(new h(t)));
			}
			let i = x(), a = [];
			if (t === void 0) for (let e of this.#e) a.push(e[0]);
			else {
				let e = this.#n(r, n);
				for (let t of e) a.push(t[0]);
			}
			return queueMicrotask(() => {
				let e = [];
				for (let t of a) {
					let n = g(t, void 0, new AbortController().signal, `immutable`);
					e.push(n);
				}
				i.resolve(Object.freeze(e));
			}), i.promise;
		}
		#t(e) {
			let t = this.#e, n = [...t], r = [], a = [];
			try {
				for (let n of e) {
					if (n.type !== `delete` && n.type !== `put`) throw d.errors.exception({
						header: `Cache.#batchCacheOperations`,
						message: `operation type does not match "delete" or "put"`
					});
					if (n.type === `delete` && n.response != null) throw d.errors.exception({
						header: `Cache.#batchCacheOperations`,
						message: `delete operation should not have an associated response`
					});
					if (this.#n(n.request, n.options, r).length) throw new DOMException(`???`, `InvalidStateError`);
					let e;
					if (n.type === `delete`) {
						if (e = this.#n(n.request, n.options), e.length === 0) return [];
						for (let n of e) {
							let e = t.indexOf(n);
							i(e !== -1), t.splice(e, 1);
						}
					} else if (n.type === `put`) {
						if (n.response == null) throw d.errors.exception({
							header: `Cache.#batchCacheOperations`,
							message: `put operation should have an associated response`
						});
						let a = n.request;
						if (!y(a.url)) throw d.errors.exception({
							header: `Cache.#batchCacheOperations`,
							message: `expected http or https scheme`
						});
						if (a.method !== `GET`) throw d.errors.exception({
							header: `Cache.#batchCacheOperations`,
							message: `not get method`
						});
						if (n.options != null) throw d.errors.exception({
							header: `Cache.#batchCacheOperations`,
							message: `options must not be defined`
						});
						e = this.#n(n.request);
						for (let n of e) {
							let e = t.indexOf(n);
							i(e !== -1), t.splice(e, 1);
						}
						t.push([n.request, n.response]), r.push([n.request, n.response]);
					}
					a.push([n.request, n.response]);
				}
				return a;
			} catch (e) {
				throw this.#e.length = 0, this.#e = n, e;
			}
		}
		#n(e, t, n) {
			let r = [], i = n ?? this.#e;
			for (let n of i) {
				let [i, a] = n;
				this.#r(e, i, a, t) && r.push(n);
			}
			return r;
		}
		#r(e, t, n = null, r) {
			let i = new URL(e.url), a = new URL(t.url);
			if (r?.ignoreSearch && (a.search = ``, i.search = ``), !o(i, a, !0)) return !1;
			if (n == null || r?.ignoreVary || !n.headersList.contains(`vary`)) return !0;
			let c = s(n.headersList.get(`vary`));
			for (let n of c) if (n === `*` || t.headersList.get(n) !== e.headersList.get(n)) return !1;
			return !0;
		}
		#i(e, t, n = 1 / 0) {
			let r = null;
			if (e !== void 0) {
				if (d.is.Request(e)) {
					if ((r = _(e)).method !== `GET` && !t.ignoreMethod) return [];
				} else typeof e == `string` && (r = _(new h(e)));
			}
			let i = [];
			if (e === void 0) for (let e of this.#e) i.push(e[1]);
			else {
				let e = this.#n(r, t);
				for (let t of e) i.push(t[1]);
			}
			let a = [];
			for (let e of i) {
				let t = p(f(e), `immutable`);
				if (a.push(t), a.length >= n) break;
			}
			return Object.freeze(a);
		}
	};
	Object.defineProperties(S.prototype, {
		[Symbol.toStringTag]: {
			value: `Cache`,
			configurable: !0
		},
		match: l,
		matchAll: l,
		add: l,
		addAll: l,
		put: l,
		delete: l,
		keys: l
	});
	let C = [
		{
			key: `ignoreSearch`,
			converter: d.converters.boolean,
			defaultValue: () => !1
		},
		{
			key: `ignoreMethod`,
			converter: d.converters.boolean,
			defaultValue: () => !1
		},
		{
			key: `ignoreVary`,
			converter: d.converters.boolean,
			defaultValue: () => !1
		}
	];
	d.converters.CacheQueryOptions = d.dictionaryConverter(C), d.converters.MultiCacheQueryOptions = d.dictionaryConverter([...C, {
		key: `cacheName`,
		converter: d.converters.DOMString
	}]), d.converters.Response = d.interfaceConverter(d.is.Response, `Response`), d.converters[`sequence<RequestInfo>`] = d.sequenceConverter(d.converters.RequestInfo), t.exports = { Cache: S };
})), or$1 = /* @__PURE__ */ c$2(((e, t) => {
	let { Cache: n } = ar(), { webidl: i } = D(), { kEnumerableProperty: a } = c(), { kConstruct: o } = r();
	var s = class e {
		#e = /* @__PURE__ */ new Map();
		constructor() {
			arguments[0] !== o && i.illegalConstructor(), i.util.markAsUncloneable(this);
		}
		async match(t, r = {}) {
			if (i.brandCheck(this, e), i.argumentLengthCheck(arguments, 1, `CacheStorage.match`), t = i.converters.RequestInfo(t), (r = i.converters.MultiCacheQueryOptions(r)).cacheName != null) {
				if (this.#e.has(r.cacheName)) {
					let e = this.#e.get(r.cacheName);
					return await new n(o, e).match(t, r);
				}
			} else for (let e of this.#e.values()) {
				let i = await new n(o, e).match(t, r);
				if (i !== void 0) return i;
			}
		}
		async has(t) {
			i.brandCheck(this, e);
			let n = `CacheStorage.has`;
			return i.argumentLengthCheck(arguments, 1, n), t = i.converters.DOMString(t, n, `cacheName`), this.#e.has(t);
		}
		async open(t) {
			i.brandCheck(this, e);
			let r = `CacheStorage.open`;
			if (i.argumentLengthCheck(arguments, 1, r), t = i.converters.DOMString(t, r, `cacheName`), this.#e.has(t)) {
				let e = this.#e.get(t);
				return new n(o, e);
			}
			let a = [];
			return this.#e.set(t, a), new n(o, a);
		}
		async delete(t) {
			i.brandCheck(this, e);
			let n = `CacheStorage.delete`;
			return i.argumentLengthCheck(arguments, 1, n), t = i.converters.DOMString(t, n, `cacheName`), this.#e.delete(t);
		}
		async keys() {
			return i.brandCheck(this, e), [...this.#e.keys()];
		}
	};
	Object.defineProperties(s.prototype, {
		[Symbol.toStringTag]: {
			value: `CacheStorage`,
			configurable: !0
		},
		match: a,
		has: a,
		open: a,
		delete: a,
		keys: a
	}), t.exports = { CacheStorage: s };
})), sr = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = {
		maxAttributeValueSize: 1024,
		maxNameValuePairSize: 4096
	};
})), cr = /* @__PURE__ */ c$2(((e, t) => {
	function n(e) {
		for (let t = 0; t < e.length; ++t) {
			let n = e.charCodeAt(t);
			if (n < 33 || n > 126 || n === 34 || n === 40 || n === 41 || n === 60 || n === 62 || n === 64 || n === 44 || n === 59 || n === 58 || n === 92 || n === 47 || n === 91 || n === 93 || n === 63 || n === 61 || n === 123 || n === 125) throw Error(`Invalid cookie name`);
		}
	}
	function r(e) {
		let t = e.length, n = 0;
		if (e[0] === `"`) {
			if (t === 1 || e[t - 1] !== `"`) throw Error(`Invalid cookie value`);
			--t, ++n;
		}
		for (; n < t;) {
			let t = e.charCodeAt(n++);
			if (t < 33 || t > 126 || t === 34 || t === 44 || t === 59 || t === 92) throw Error(`Invalid cookie value`);
		}
	}
	function i(e) {
		for (let t = 0; t < e.length; ++t) {
			let n = e.charCodeAt(t);
			if (n < 32 || n > 126 || n === 59) throw Error(`Invalid cookie path`);
		}
	}
	function a(e) {
		return e >= 48 && e <= 57 || e >= 65 && e <= 90 || e >= 97 && e <= 122;
	}
	let o = [
		`Sun`,
		`Mon`,
		`Tue`,
		`Wed`,
		`Thu`,
		`Fri`,
		`Sat`
	], s = [
		`Jan`,
		`Feb`,
		`Mar`,
		`Apr`,
		`May`,
		`Jun`,
		`Jul`,
		`Aug`,
		`Sep`,
		`Oct`,
		`Nov`,
		`Dec`
	], c = Array(61).fill(0).map((e, t) => t.toString().padStart(2, `0`));
	function l(e) {
		return typeof e == `number` && (e = new Date(e)), `${o[e.getUTCDay()]}, ${c[e.getUTCDate()]} ${s[e.getUTCMonth()]} ${e.getUTCFullYear()} ${c[e.getUTCHours()]}:${c[e.getUTCMinutes()]}:${c[e.getUTCSeconds()]} GMT`;
	}
	t.exports = {
		isCTLExcludingHtab: function(e) {
			for (let t = 0; t < e.length; ++t) {
				let n = e.charCodeAt(t);
				if (n >= 0 && n <= 8 || n >= 10 && n <= 31 || n === 127) return !0;
			}
			return !1;
		},
		validateCookieName: n,
		validateCookiePath: i,
		validateCookieValue: r,
		toIMFDate: l,
		stringify: function(e) {
			if (e.name.length === 0) return null;
			n(e.name), r(e.value);
			let t = [`${e.name}=${e.value}`];
			if (e.name.startsWith(`__Secure-`) && (e.secure = !0), e.name.startsWith(`__Host-`) && (e.secure = !0, e.domain = null, e.path = `/`), e.secure && t.push(`Secure`), e.httpOnly && t.push(`HttpOnly`), typeof e.maxAge == `number` && (function(e) {
				if (e < 0) throw Error(`Invalid cookie max-age`);
			}(e.maxAge), t.push(`Max-Age=${e.maxAge}`)), e.domain && (function(e) {
				if (e === ` `) return;
				if (e.length > 255) throw Error(`Invalid cookie domain`);
				let t = 0;
				for (let n = 0; n < e.length; ++n) {
					let r = e.charCodeAt(n);
					if (r === 46) {
						if (t === 0 || e.charCodeAt(n - 1) === 45) throw Error(`Invalid cookie domain`);
						t = 0;
					} else if (t === 0 && !a(r) || !a(r) && r !== 45 || ++t > 63) throw Error(`Invalid cookie domain`);
				}
				if (t === 0 || e.charCodeAt(e.length - 1) === 45) throw Error(`Invalid cookie domain`);
			}(e.domain), t.push(`Domain=${e.domain}`)), e.path && (i(e.path), t.push(`Path=${e.path}`)), e.expires != null) {
				let n = e.expires instanceof Date ? e.expires.getTime() : e.expires;
				typeof n == `number` && Number.isFinite(n) && Math.abs(n) <= 864e13 && t.push(`Expires=${l(e.expires)}`);
			}
			e.sameSite && t.push(`SameSite=${e.sameSite}`);
			for (let i of e.unparsed) {
				if (!i.includes(`=`)) throw Error(`Invalid unparsed`);
				let [e, ...a] = i.split(`=`), o = e.trim(), s = a.join(`=`);
				n(o), r(s), t.push(`${o}=${s}`);
			}
			return t.join(`; `);
		}
	};
})), lr = /* @__PURE__ */ c$2(((e, t) => {
	let { collectASequenceOfCodePointsFast: r } = w(), { maxNameValuePairSize: i, maxAttributeValueSize: a } = sr(), { isCTLExcludingHtab: o } = cr(), s = (/* @__PURE__ */ n())(`node:assert`);
	function c(e, t = {}) {
		for (;;) {
			if (e.length === 0) return t;
			s(e[0] === `;`), e = e.slice(1);
			let n = ``;
			e.includes(`;`) ? (n = r(`;`, e, { position: 0 }), e = e.slice(n.length)) : (n = e, e = ``);
			let i = ``, o = ``;
			if (n.includes(`=`)) {
				let e = { position: 0 };
				i = r(`=`, n, e), o = n.slice(e.position + 1);
			} else i = n;
			if (i = i.trim(), o = o.trim(), o.length > a) continue;
			let c = i.toLowerCase();
			if (c === `expires`) t.expires = new Date(o);
			else if (c === `max-age`) {
				let e = o.charCodeAt(0);
				if ((e < 48 || e > 57) && o[0] !== `-` || !/^\d+$/.test(o)) continue;
				t.maxAge = Number(o);
			} else if (c === `domain`) {
				let e = o;
				e[0] === `.` && (e = e.slice(1)), e = e.toLowerCase(), t.domain = e;
			} else if (c === `path`) {
				let e = ``;
				e = o.length === 0 || o[0] !== `/` ? `/` : o, t.path = e;
			} else if (c === `secure`) t.secure = !0;
			else if (c === `httponly`) t.httpOnly = !0;
			else if (c === `samesite`) {
				let e = o.toLowerCase();
				e === `none` ? t.sameSite = `None` : e === `strict` ? t.sameSite = `Strict` : e === `lax` && (t.sameSite = `Lax`);
			} else t.unparsed ??= [], t.unparsed.push(`${i}=${o}`);
		}
	}
	t.exports = {
		parseSetCookie: function(e) {
			if (o(e)) return null;
			let t = ``, n = ``, a = ``, s = ``;
			if (e.includes(`;`)) {
				let i = { position: 0 };
				t = r(`;`, e, i), n = e.slice(i.position);
			} else t = e;
			if (!t.includes(`=`)) s = t;
			else {
				let e = { position: 0 };
				a = r(`=`, t, e), s = t.slice(e.position + 1);
			}
			return a = a.trim(), s = s.trim(), a.length + s.length > i ? null : {
				name: a,
				value: s,
				...c(n)
			};
		},
		parseUnparsedAttributes: c
	};
})), ur = /* @__PURE__ */ c$2(((e, t) => {
	let { parseSetCookie: n } = lr(), { stringify: r } = cr(), { webidl: i } = D(), { Headers: a } = dn(), o = i.brandCheckMultiple([a, globalThis.Headers].filter(Boolean));
	function s(e, t) {
		i.argumentLengthCheck(arguments, 2, `setCookie`), o(e), t = i.converters.Cookie(t);
		let n = r(t);
		n && e.append(`set-cookie`, n, !0);
	}
	i.converters.DeleteCookieAttributes = i.dictionaryConverter([{
		converter: i.nullableConverter(i.converters.DOMString),
		key: `path`,
		defaultValue: () => null
	}, {
		converter: i.nullableConverter(i.converters.DOMString),
		key: `domain`,
		defaultValue: () => null
	}]), i.converters.Cookie = i.dictionaryConverter([
		{
			converter: i.converters.DOMString,
			key: `name`
		},
		{
			converter: i.converters.DOMString,
			key: `value`
		},
		{
			converter: i.nullableConverter((e) => typeof e == `number` ? i.converters[`unsigned long long`](e) : new Date(e)),
			key: `expires`,
			defaultValue: () => null
		},
		{
			converter: i.nullableConverter(i.converters[`long long`]),
			key: `maxAge`,
			defaultValue: () => null
		},
		{
			converter: i.nullableConverter(i.converters.DOMString),
			key: `domain`,
			defaultValue: () => null
		},
		{
			converter: i.nullableConverter(i.converters.DOMString),
			key: `path`,
			defaultValue: () => null
		},
		{
			converter: i.nullableConverter(i.converters.boolean),
			key: `secure`,
			defaultValue: () => null
		},
		{
			converter: i.nullableConverter(i.converters.boolean),
			key: `httpOnly`,
			defaultValue: () => null
		},
		{
			converter: i.converters.USVString,
			key: `sameSite`,
			allowedValues: [
				`Strict`,
				`Lax`,
				`None`
			]
		},
		{
			converter: i.sequenceConverter(i.converters.DOMString),
			key: `unparsed`,
			defaultValue: () => []
		}
	]), t.exports = {
		getCookies: function(e) {
			i.argumentLengthCheck(arguments, 1, `getCookies`), o(e);
			let t = e.get(`cookie`), n = { __proto__: null };
			if (!t) return n;
			for (let e of t.split(`;`)) {
				let [t, ...r] = e.split(`=`);
				n[t.trim()] = r.join(`=`);
			}
			return n;
		},
		deleteCookie: function(e, t, n) {
			o(e);
			let r = `deleteCookie`;
			i.argumentLengthCheck(arguments, 2, r), t = i.converters.DOMString(t, r, `name`), n = i.converters.DeleteCookieAttributes(n), s(e, {
				name: t,
				value: ``,
				expires: /* @__PURE__ */ new Date(0),
				...n
			});
		},
		getSetCookies: function(e) {
			i.argumentLengthCheck(arguments, 1, `getSetCookies`), o(e);
			let t = e.getSetCookie();
			return t ? t.map((e) => n(e)) : [];
		},
		setCookie: s,
		parseCookie: function(e) {
			return e = i.converters.DOMString(e), n(e);
		}
	};
})), dr = /* @__PURE__ */ c$2(((e, t) => {
	let { webidl: n } = D(), { kEnumerableProperty: i } = c(), { kConstruct: a } = r();
	var o = class e extends Event {
		#e;
		constructor(e, t = {}) {
			if (e === a) {
				super(arguments[1], arguments[2]), n.util.markAsUncloneable(this);
				return;
			}
			let r = `MessageEvent constructor`;
			n.argumentLengthCheck(arguments, 1, r), e = n.converters.DOMString(e, r, `type`), t = n.converters.MessageEventInit(t, r, `eventInitDict`), super(e, t), this.#e = t, n.util.markAsUncloneable(this);
		}
		get data() {
			return n.brandCheck(this, e), this.#e.data;
		}
		get origin() {
			return n.brandCheck(this, e), this.#e.origin;
		}
		get lastEventId() {
			return n.brandCheck(this, e), this.#e.lastEventId;
		}
		get source() {
			return n.brandCheck(this, e), this.#e.source;
		}
		get ports() {
			return n.brandCheck(this, e), Object.isFrozen(this.#e.ports) || Object.freeze(this.#e.ports), this.#e.ports;
		}
		initMessageEvent(t, r = !1, i = !1, a = null, o = ``, s = ``, c = null, l = []) {
			return n.brandCheck(this, e), n.argumentLengthCheck(arguments, 1, `MessageEvent.initMessageEvent`), new e(t, {
				bubbles: r,
				cancelable: i,
				data: a,
				origin: o,
				lastEventId: s,
				source: c,
				ports: l
			});
		}
		static createFastMessageEvent(t, n) {
			let r = new e(a, t, n);
			return r.#e = n, r.#e.data ??= null, r.#e.origin ??= ``, r.#e.lastEventId ??= ``, r.#e.source ??= null, r.#e.ports ??= [], r;
		}
	};
	let { createFastMessageEvent: s } = o;
	delete o.createFastMessageEvent;
	var l = class e extends Event {
		#e;
		constructor(e, t = {}) {
			let r = `CloseEvent constructor`;
			n.argumentLengthCheck(arguments, 1, r), e = n.converters.DOMString(e, r, `type`), t = n.converters.CloseEventInit(t), super(e, t), this.#e = t, n.util.markAsUncloneable(this);
		}
		get wasClean() {
			return n.brandCheck(this, e), this.#e.wasClean;
		}
		get code() {
			return n.brandCheck(this, e), this.#e.code;
		}
		get reason() {
			return n.brandCheck(this, e), this.#e.reason;
		}
	}, u = class e extends Event {
		#e;
		constructor(e, t) {
			let r = `ErrorEvent constructor`;
			n.argumentLengthCheck(arguments, 1, r), super(e, t), n.util.markAsUncloneable(this), e = n.converters.DOMString(e, r, `type`), t = n.converters.ErrorEventInit(t ?? {}), this.#e = t;
		}
		get message() {
			return n.brandCheck(this, e), this.#e.message;
		}
		get filename() {
			return n.brandCheck(this, e), this.#e.filename;
		}
		get lineno() {
			return n.brandCheck(this, e), this.#e.lineno;
		}
		get colno() {
			return n.brandCheck(this, e), this.#e.colno;
		}
		get error() {
			return n.brandCheck(this, e), this.#e.error;
		}
	};
	Object.defineProperties(o.prototype, {
		[Symbol.toStringTag]: {
			value: `MessageEvent`,
			configurable: !0
		},
		data: i,
		origin: i,
		lastEventId: i,
		source: i,
		ports: i,
		initMessageEvent: i
	}), Object.defineProperties(l.prototype, {
		[Symbol.toStringTag]: {
			value: `CloseEvent`,
			configurable: !0
		},
		reason: i,
		code: i,
		wasClean: i
	}), Object.defineProperties(u.prototype, {
		[Symbol.toStringTag]: {
			value: `ErrorEvent`,
			configurable: !0
		},
		message: i,
		filename: i,
		lineno: i,
		colno: i,
		error: i
	}), n.converters.MessagePort = n.interfaceConverter(n.is.MessagePort, `MessagePort`), n.converters[`sequence<MessagePort>`] = n.sequenceConverter(n.converters.MessagePort);
	let d = [
		{
			key: `bubbles`,
			converter: n.converters.boolean,
			defaultValue: () => !1
		},
		{
			key: `cancelable`,
			converter: n.converters.boolean,
			defaultValue: () => !1
		},
		{
			key: `composed`,
			converter: n.converters.boolean,
			defaultValue: () => !1
		}
	];
	n.converters.MessageEventInit = n.dictionaryConverter([
		...d,
		{
			key: `data`,
			converter: n.converters.any,
			defaultValue: () => null
		},
		{
			key: `origin`,
			converter: n.converters.USVString,
			defaultValue: () => ``
		},
		{
			key: `lastEventId`,
			converter: n.converters.DOMString,
			defaultValue: () => ``
		},
		{
			key: `source`,
			converter: n.nullableConverter(n.converters.MessagePort),
			defaultValue: () => null
		},
		{
			key: `ports`,
			converter: n.converters[`sequence<MessagePort>`],
			defaultValue: () => []
		}
	]), n.converters.CloseEventInit = n.dictionaryConverter([
		...d,
		{
			key: `wasClean`,
			converter: n.converters.boolean,
			defaultValue: () => !1
		},
		{
			key: `code`,
			converter: n.converters[`unsigned short`],
			defaultValue: () => 0
		},
		{
			key: `reason`,
			converter: n.converters.USVString,
			defaultValue: () => ``
		}
	]), n.converters.ErrorEventInit = n.dictionaryConverter([
		...d,
		{
			key: `message`,
			converter: n.converters.DOMString,
			defaultValue: () => ``
		},
		{
			key: `filename`,
			converter: n.converters.USVString,
			defaultValue: () => ``
		},
		{
			key: `lineno`,
			converter: n.converters[`unsigned long`],
			defaultValue: () => 0
		},
		{
			key: `colno`,
			converter: n.converters[`unsigned long`],
			defaultValue: () => 0
		},
		{
			key: `error`,
			converter: n.converters.any
		}
	]), t.exports = {
		MessageEvent: o,
		CloseEvent: l,
		ErrorEvent: u,
		createFastMessageEvent: s
	};
})), ei = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = {
		uid: `258EAFA5-E914-47DA-95CA-C5AB0DC85B11`,
		sentCloseFrameState: {
			SENT: 1,
			RECEIVED: 2
		},
		staticPropertyDescriptors: {
			enumerable: !0,
			writable: !1,
			configurable: !1
		},
		states: {
			CONNECTING: 0,
			OPEN: 1,
			CLOSING: 2,
			CLOSED: 3
		},
		opcodes: {
			CONTINUATION: 0,
			TEXT: 1,
			BINARY: 2,
			CLOSE: 8,
			PING: 9,
			PONG: 10
		},
		maxUnsigned16Bit: 65535,
		parserStates: {
			INFO: 0,
			PAYLOADLENGTH_16: 2,
			PAYLOADLENGTH_64: 3,
			READ_DATA: 4
		},
		emptyBuffer: Buffer.allocUnsafe(0),
		sendHints: {
			text: 1,
			typedArray: 2,
			arrayBuffer: 3,
			blob: 4
		}
	};
})), ti = /* @__PURE__ */ c$2(((e, t) => {
	let { states: r, opcodes: i } = ei(), { isUtf8: a } = (/* @__PURE__ */ n())(`node:buffer`), { removeHTTPWhitespace: o } = T(), { collectASequenceOfCodePointsFast: s } = w();
	function c(e) {
		return e === i.CLOSE || e === i.PING || e === i.PONG;
	}
	function l(e) {
		return e === i.CONTINUATION;
	}
	function u(e) {
		return e === i.TEXT || e === i.BINARY;
	}
	t.exports = {
		isConnecting: function(e) {
			return e === r.CONNECTING;
		},
		isEstablished: function(e) {
			return e === r.OPEN;
		},
		isClosing: function(e) {
			return e === r.CLOSING;
		},
		isClosed: function(e) {
			return e === r.CLOSED;
		},
		fireEvent: function(e, t, n = (e, t) => new Event(e, t), r = {}) {
			let i = n(e, r);
			t.dispatchEvent(i);
		},
		isValidSubprotocol: function(e) {
			if (e.length === 0) return !1;
			for (let t = 0; t < e.length; ++t) {
				let n = e.charCodeAt(t);
				if (n < 33 || n > 126 || n === 34 || n === 40 || n === 41 || n === 44 || n === 47 || n === 58 || n === 59 || n === 60 || n === 61 || n === 62 || n === 63 || n === 64 || n === 91 || n === 92 || n === 93 || n === 123 || n === 125) return !1;
			}
			return !0;
		},
		isValidStatusCode: function(e) {
			return e >= 1e3 && e < 1015 ? e !== 1004 && e !== 1005 && e !== 1006 : e >= 3e3 && e <= 4999;
		},
		websocketMessageReceived: function(e, t, n) {
			e.onMessage(t, n);
		},
		utf8Decode: (() => {
			if (typeof process.versions.icu == `string`) {
				let e = new TextDecoder(`utf-8`, { fatal: !0 });
				return e.decode.bind(e);
			}
			return function(e) {
				if (a(e)) return e.toString(`utf-8`);
				throw TypeError(`Invalid utf-8 received.`);
			};
		})(),
		isControlFrame: c,
		isContinuationFrame: l,
		isTextBinaryFrame: u,
		isValidOpcode: function(e) {
			return u(e) || l(e) || c(e);
		},
		parseExtensions: function(e) {
			let t = { position: 0 }, n = /* @__PURE__ */ new Map();
			for (; t.position < e.length;) {
				let [r, i = ``] = s(`;`, e, t).split(`=`, 2);
				n.set(o(r, !0, !1), o(i, !1, !0)), t.position++;
			}
			return n;
		},
		isValidClientWindowBits: function(e) {
			if (e.length === 0) return !1;
			for (let t = 0; t < e.length; t++) {
				let n = e.charCodeAt(t);
				if (n < 48 || n > 57) return !1;
			}
			let t = Number.parseInt(e, 10);
			return t >= 8 && t <= 15;
		},
		toArrayBuffer: function(e) {
			return e.byteLength === e.buffer.byteLength ? e.buffer : new Uint8Array(e).buffer;
		},
		getURLRecord: function(e, t) {
			let n;
			try {
				n = new URL(e, t);
			} catch (e) {
				throw new DOMException(e, `SyntaxError`);
			}
			if (n.protocol === `http:` ? n.protocol = `ws:` : n.protocol === `https:` && (n.protocol = `wss:`), n.protocol !== `ws:` && n.protocol !== `wss:`) throw new DOMException(`expected a ws: or wss: url`, `SyntaxError`);
			if (n.hash.length || n.href.endsWith(`#`)) throw new DOMException(`hash`, `SyntaxError`);
			return n;
		},
		validateCloseCodeAndReason: function(e, t) {
			if (e !== null && e !== 1e3 && (e < 3e3 || e > 4999)) throw new DOMException(`invalid code`, `InvalidAccessError`);
			if (t !== null) {
				let e = Buffer.byteLength(t);
				if (e > 123) throw new DOMException(`Reason must be less than 123 bytes; received ${e}`, `SyntaxError`);
			}
		}
	};
})), ni = /* @__PURE__ */ c$2(((e, t) => {
	let { runtimeFeatures: r } = E(), { maxUnsigned16Bit: i, opcodes: a } = ei(), o = 8192, s = null, c = o, l = r.has(`crypto`) ? (/* @__PURE__ */ n())(`node:crypto`).randomFillSync : function(e, t, n) {
		for (let t = 0; t < e.length; ++t) e[t] = Math.random() * 255 | 0;
		return e;
	};
	function u() {
		return c === o && (c = 0, l(s ??= Buffer.allocUnsafeSlow(o), 0, o)), [
			s[c++],
			s[c++],
			s[c++],
			s[c++]
		];
	}
	t.exports = {
		WebsocketFrameSend: class {
			constructor(e) {
				this.frameData = e;
			}
			createFrame(e) {
				let t = this.frameData, n = u(), r = t?.byteLength ?? 0, a = r, o = 6;
				r > i ? (o += 8, a = 127) : r > 125 && (o += 2, a = 126);
				let s = Buffer.allocUnsafe(r + o);
				/*! ws. MIT License. Einar Otto Stangvik <einaros@gmail.com> */
				s[0] = s[1] = 0, s[0] |= 128, s[0] = (s[0] & 240) + e, s[o - 4] = n[0], s[o - 3] = n[1], s[o - 2] = n[2], s[o - 1] = n[3], s[1] = a, a === 126 ? s.writeUInt16BE(r, 2) : a === 127 && (s[2] = s[3] = 0, s.writeUIntBE(r, 4, 6)), s[1] |= 128;
				for (let e = 0; e < r; ++e) s[o + e] = t[e] ^ n[e & 3];
				return s;
			}
			static createFastTextFrame(e) {
				let t = u(), n = e.length;
				for (let r = 0; r < n; ++r) e[r] ^= t[r & 3];
				let r = n, o = 6;
				n > i ? (o += 8, r = 127) : n > 125 && (o += 2, r = 126);
				let s = Buffer.allocUnsafeSlow(o);
				return s[0] = 128 | a.TEXT, s[1] = r | 128, s[o - 4] = t[0], s[o - 3] = t[1], s[o - 2] = t[2], s[o - 1] = t[3], r === 126 ? s.writeUInt16BE(n, 2) : r === 127 && (s[2] = s[3] = 0, s.writeUIntBE(n, 4, 6)), [s, e];
			}
		},
		generateMask: u
	};
})), ri = /* @__PURE__ */ c$2(((e, t) => {
	let { uid: r, states: i, sentCloseFrameState: a, emptyBuffer: o, opcodes: s } = ei(), { parseExtensions: c, isClosed: l, isClosing: u, isEstablished: d, isConnecting: f, validateCloseCodeAndReason: p } = ti(), { makeRequest: m } = tr(), { fetching: h } = rr(), { Headers: g, getHeadersList: _ } = dn(), { getDecodeSplit: v } = O(), { WebsocketFrameSend: y } = ni(), b = (/* @__PURE__ */ n())(`node:assert`), { runtimeFeatures: x } = E(), S = x.has(`crypto`) ? (/* @__PURE__ */ n())(`node:crypto`) : null, C = !1;
	function w(e, t, n, r = !1) {
		if (t ??= null, n ??= ``, r && p(t, n), !(l(e.readyState) || u(e.readyState))) {
			if (!d(e.readyState)) D(e), e.readyState = i.CLOSING;
			else if (!e.closeState.has(a.SENT) && !e.closeState.has(a.RECEIVED)) {
				let r = new y();
				n.length !== 0 && t === null && (t = 1e3), b(t === null || Number.isInteger(t)), t === null && n.length === 0 ? r.frameData = o : t !== null && n === null ? (r.frameData = Buffer.allocUnsafe(2), r.frameData.writeUInt16BE(t, 0)) : t !== null && n !== null ? (r.frameData = Buffer.allocUnsafe(2 + Buffer.byteLength(n)), r.frameData.writeUInt16BE(t, 0), r.frameData.write(n, 2, `utf-8`)) : r.frameData = o, e.socket.write(r.createFrame(s.CLOSE)), e.closeState.add(a.SENT), e.readyState = i.CLOSING;
			} else e.readyState = i.CLOSING;
		}
	}
	function T(e, t, n, r, i) {
		t.socket?.session != null && !t.socket.destroyed && t.socket.destroy(), D(e, n, r, i);
	}
	function D(e, t, n, r) {
		d(e.readyState) && w(e, t, n, !1), e.controller.abort(), f(e.readyState) ? e.onSocketClose() : e.socket?.destroyed === !1 && e.socket.destroy();
	}
	t.exports = {
		establishWebSocketConnection: function(e, t, n, i, a) {
			e.protocol = e.protocol === `ws:` ? `http:` : `https:`;
			let o = m({
				urlList: [e],
				client: n,
				serviceWorkers: `none`,
				referrer: `no-referrer`,
				mode: `websocket`,
				credentials: `include`,
				cache: `no-store`,
				redirect: `error`,
				useURLCredentials: !0
			});
			a.headers && (o.headersList = _(new g(a.headers)));
			let s = S.randomBytes(16).toString(`base64`);
			o.headersList.append(`sec-websocket-key`, s, !0), o.headersList.append(`sec-websocket-version`, `13`, !0);
			for (let e of t) o.headersList.append(`sec-websocket-protocol`, e, !0);
			return o.headersList.append(`sec-websocket-extensions`, `permessage-deflate; client_max_window_bits`, !0), h({
				request: o,
				useParallelQueue: !0,
				dispatcher: a.dispatcher,
				processResponse(e) {
					if (e.type === `error` || e.status !== 101) {
						if (e.socket?.session == null) {
							T(i, e, 1002, `Received network error or non-101 status code.`, e.error);
							return;
						}
						if (e.status !== 200) {
							T(i, e, 1002, `Received network error or non-200 status code.`, e.error);
							return;
						}
					}
					if (C === !1 && e.socket?.session != null && (process.emitWarning(`WebSocket over HTTP2 is experimental, and subject to change.`, `ExperimentalWarning`), C = !0), t.length !== 0 && !e.headersList.get(`Sec-WebSocket-Protocol`)) {
						T(i, e, 1002, `Server did not respond with sent protocols.`);
						return;
					}
					if (e.socket.session == null && e.headersList.get(`Upgrade`)?.toLowerCase() !== `websocket`) {
						T(i, e, 1002, `Server did not set Upgrade header to "websocket".`);
						return;
					}
					if (e.socket.session == null && e.headersList.get(`Connection`)?.toLowerCase() !== `upgrade`) {
						T(i, e, 1002, `Server did not set Connection header to "upgrade".`);
						return;
					}
					if (e.headersList.get(`Sec-WebSocket-Accept`) !== S.hash(`sha1`, s + r, `base64`)) {
						T(i, e, 1002, `Incorrect hash received in Sec-WebSocket-Accept header.`);
						return;
					}
					let n = e.headersList.get(`Sec-WebSocket-Extensions`), a;
					if (n !== null && !(a = c(n)).has(`permessage-deflate`)) {
						T(i, e, 1002, `Sec-WebSocket-Extensions header does not match.`);
						return;
					}
					let l = e.headersList.get(`Sec-WebSocket-Protocol`);
					if (l !== null) {
						let t = v(`sec-websocket-protocol`, o.headersList);
						if (t === null || !t.includes(l)) {
							T(i, e, 1002, `Protocol was not set in the opening handshake.`);
							return;
						}
					}
					e.socket.on(`data`, i.onSocketData), e.socket.on(`close`, i.onSocketClose), e.socket.on(`error`, i.onSocketError), i.wasEverConnected = !0, i.onConnectionEstablished(e, a);
				}
			});
		},
		failWebsocketConnection: D,
		closeWebSocketConnection: w
	};
})), ii = /* @__PURE__ */ c$2(((e, t) => {
	let { createInflateRaw: r, Z_DEFAULT_WINDOWBITS: i } = (/* @__PURE__ */ n())(`node:zlib`), { isValidClientWindowBits: o } = ti(), { MessageSizeExceededError: s } = a(), c = Buffer.from([
		0,
		0,
		255,
		255
	]), l = Symbol(`kBuffer`), u = Symbol(`kLength`);
	t.exports = { PerMessageDeflate: class {
		#e;
		#t = {};
		#n = 0;
		constructor(e, t) {
			this.#t.serverNoContextTakeover = e.has(`server_no_context_takeover`), this.#t.serverMaxWindowBits = e.get(`server_max_window_bits`), this.#n = t.maxPayloadSize;
		}
		decompress(e, t, n) {
			if (!this.#e) {
				let e = i;
				if (this.#t.serverMaxWindowBits) {
					if (!o(this.#t.serverMaxWindowBits)) {
						n(/* @__PURE__ */ Error(`Invalid server_max_window_bits`));
						return;
					}
					e = Number.parseInt(this.#t.serverMaxWindowBits);
				}
				try {
					this.#e = r({ windowBits: e });
				} catch (e) {
					n(e);
					return;
				}
				this.#e[l] = [], this.#e[u] = 0, this.#e.on(`data`, (e) => {
					this.#e[u] += e.length, this.#n > 0 && this.#e[u] > this.#n ? (n(new s()), this.#e.removeAllListeners(), this.#e.destroy(), this.#e = null) : this.#e[l].push(e);
				}), this.#e.on(`error`, (e) => {
					this.#e = null, n(e);
				});
			}
			this.#e.write(e), t && this.#e.write(c), this.#e.flush(() => {
				if (!this.#e) return;
				let e = Buffer.concat(this.#e[l], this.#e[u]);
				this.#e[l].length = 0, this.#e[u] = 0, n(null, e);
			});
		}
	} };
})), ai = /* @__PURE__ */ c$2(((e, t) => {
	let { Writable: r } = (/* @__PURE__ */ n())(`node:stream`), i = (/* @__PURE__ */ n())(`node:assert`), { parserStates: o, opcodes: s, states: c, emptyBuffer: l, sentCloseFrameState: u } = ei(), { isValidStatusCode: d, isValidOpcode: f, websocketMessageReceived: p, utf8Decode: m, isControlFrame: h, isTextBinaryFrame: g, isContinuationFrame: _ } = ti(), { failWebsocketConnection: v } = ri(), { WebsocketFrameSend: y } = ni(), { PerMessageDeflate: b } = ii(), { MessageSizeExceededError: x } = a();
	t.exports = { ByteParser: class extends r {
		#e = [];
		#t = 0;
		#n = 0;
		#r = !1;
		#i = o.INFO;
		#a = {};
		#o = [];
		#s;
		#c;
		#l;
		#u;
		constructor(e, t, n = {}) {
			super(), this.#c = e, this.#s = t ?? /* @__PURE__ */ new Map(), this.#l = n.maxFragments ?? 0, this.#u = n.maxPayloadSize ?? 0, this.#s.has(`permessage-deflate`) && this.#s.set(`permessage-deflate`, new b(t, n));
		}
		_write(e, t, n) {
			this.#e.push(e), this.#n += e.length, this.#r = !0, this.run(n);
		}
		#d() {
			return this.#u > 0 && !h(this.#a.opcode) && this.#a.payloadLength + this.#t > this.#u ? (v(this.#c, 1009, `Payload size exceeds maximum allowed size`), !1) : !0;
		}
		run(e) {
			for (; this.#r;) if (this.#i === o.INFO) {
				if (this.#n < 2) return e();
				let t = this.consume(2), n = !!(t[0] & 128), r = t[0] & 15, i = (t[1] & 128) == 128, a = !n && r !== s.CONTINUATION, c = t[1] & 127, l = t[0] & 64, u = t[0] & 32, d = t[0] & 16;
				if (!f(r)) return v(this.#c, 1002, `Invalid opcode received`), e();
				if (i) return v(this.#c, 1002, `Frame cannot be masked`), e();
				if (l !== 0 && !this.#s.has(`permessage-deflate`)) {
					v(this.#c, 1002, `Expected RSV1 to be clear.`);
					return;
				}
				if (u !== 0 || d !== 0) {
					v(this.#c, 1002, `RSV1, RSV2, RSV3 must be clear`);
					return;
				}
				if (a && !g(r)) {
					v(this.#c, 1002, `Invalid frame type was fragmented.`);
					return;
				}
				if (g(r) && this.#o.length > 0) {
					v(this.#c, 1002, `Expected continuation frame`);
					return;
				}
				if (this.#a.fragmented && a) {
					v(this.#c, 1002, `Fragmented frame exceeded 125 bytes.`);
					return;
				}
				if ((c > 125 || a) && h(r)) {
					v(this.#c, 1002, `Control frame either too large or fragmented`);
					return;
				}
				if (_(r) && this.#o.length === 0 && !this.#a.compressed) {
					v(this.#c, 1002, `Unexpected continuation frame`);
					return;
				}
				if (c <= 125) {
					if (this.#a.payloadLength = c, this.#i = o.READ_DATA, !this.#d()) return;
				} else c === 126 ? this.#i = o.PAYLOADLENGTH_16 : c === 127 && (this.#i = o.PAYLOADLENGTH_64);
				g(r) && (this.#a.binaryType = r, this.#a.compressed = l !== 0), this.#a.opcode = r, this.#a.masked = i, this.#a.fin = n, this.#a.fragmented = a;
			} else if (this.#i === o.PAYLOADLENGTH_16) {
				if (this.#n < 2) return e();
				let t = this.consume(2);
				if (this.#a.payloadLength = t.readUInt16BE(0), this.#i = o.READ_DATA, !this.#d()) return;
			} else if (this.#i === o.PAYLOADLENGTH_64) {
				if (this.#n < 8) return e();
				let t = this.consume(8), n = t.readUInt32BE(0), r = t.readUInt32BE(4);
				if (n !== 0 || r > 2 ** 31 - 1) {
					v(this.#c, 1009, `Received payload length > 2^31 bytes.`);
					return;
				}
				if (this.#a.payloadLength = r, this.#i = o.READ_DATA, !this.#d()) return;
			} else if (this.#i === o.READ_DATA) {
				if (this.#n < this.#a.payloadLength) return e();
				let t = this.consume(this.#a.payloadLength);
				if (h(this.#a.opcode)) {
					if (this.#r = this.parseControlFrame(t), this.#i = o.INFO, this.#r && this.#c.socket.writableNeedDrain) {
						this.#r = !1, this.#c.socket.once(`drain`, () => {
							this.destroyed || (this.#r = !0, this.run(e));
						});
						return;
					}
				} else if (this.#a.compressed) {
					this.#s.get(`permessage-deflate`).decompress(t, this.#a.fin, (t, n) => {
						if (t) {
							let e = t instanceof x ? 1009 : 1007;
							v(this.#c, e, t.message);
						} else this.writeFragments(n) && (this.#u > 0 && this.#t > this.#u ? v(this.#c, 1009, new x().message) : (this.#a.fin ? (p(this.#c, this.#a.binaryType, this.consumeFragments()), this.#r = !0, this.#i = o.INFO) : (this.#i = o.INFO, this.#r = !0), this.run(e)));
					}, this.#t), this.#r = !1;
					break;
				} else {
					if (!this.writeFragments(t)) return;
					!this.#a.fragmented && this.#a.fin && p(this.#c, this.#a.binaryType, this.consumeFragments()), this.#i = o.INFO;
				}
			}
		}
		consume(e) {
			if (e > this.#n) throw Error(`Called consume() before buffers satiated.`);
			if (e === 0) return l;
			this.#n -= e;
			let t = this.#e[0];
			if (t.length > e) return this.#e[0] = t.subarray(e, t.length), t.subarray(0, e);
			if (t.length === e) return this.#e.shift();
			{
				let t = 0, n = Buffer.allocUnsafeSlow(e);
				for (; t !== e;) {
					let r = this.#e[0], i = r.length;
					if (i + t === e) {
						n.set(this.#e.shift(), t);
						break;
					}
					if (i + t > e) {
						n.set(r.subarray(0, e - t), t), this.#e[0] = r.subarray(e - t);
						break;
					}
					n.set(this.#e.shift(), t), t += i;
				}
				return n;
			}
		}
		writeFragments(e) {
			return this.#l > 0 && this.#o.length === this.#l ? (v(this.#c, 1008, `Too many message fragments`), !1) : (this.#t += e.length, this.#o.push(e), !0);
		}
		consumeFragments() {
			let e = this.#o;
			if (e.length === 1) return this.#t = 0, e.shift();
			let t = 0, n = Buffer.allocUnsafeSlow(this.#t);
			for (let r = 0; r < e.length; ++r) {
				let i = e[r];
				n.set(i, t), t += i.length;
			}
			return this.#o = [], this.#t = 0, n;
		}
		parseCloseBody(e) {
			i(e.length !== 1);
			let t;
			if (e.length >= 2 && (t = e.readUInt16BE(0)), t !== void 0 && !d(t)) return {
				code: 1002,
				reason: `Invalid status code`,
				error: !0
			};
			let n = e.subarray(2);
			n[0] === 239 && n[1] === 187 && n[2] === 191 && (n = n.subarray(3));
			try {
				n = m(n);
			} catch {
				return {
					code: 1007,
					reason: `Invalid UTF-8`,
					error: !0
				};
			}
			return {
				code: t,
				reason: n,
				error: !1
			};
		}
		parseControlFrame(e) {
			let { opcode: t, payloadLength: n } = this.#a;
			if (t === s.CLOSE) {
				if (n === 1) return v(this.#c, 1002, `Received close frame with a 1-byte body.`), !1;
				if (this.#a.closeInfo = this.parseCloseBody(e), this.#a.closeInfo.error) {
					let { code: e, reason: t } = this.#a.closeInfo;
					return v(this.#c, e, t), !1;
				}
				if (!this.#c.closeState.has(u.SENT) && !this.#c.closeState.has(u.RECEIVED)) {
					let e = l;
					this.#a.closeInfo.code && (e = Buffer.allocUnsafe(2), e.writeUInt16BE(this.#a.closeInfo.code, 0));
					let t = new y(e);
					this.#c.socket.write(t.createFrame(s.CLOSE)), this.#c.closeState.add(u.SENT);
				}
				return this.#c.readyState = c.CLOSING, this.#c.closeState.add(u.RECEIVED), !1;
			}
			if (t === s.PING) {
				if (!this.#c.closeState.has(u.RECEIVED)) {
					let t = new y(e);
					this.#c.socket.write(t.createFrame(s.PONG)), this.#c.onPing(e);
				}
			} else t === s.PONG && this.#c.onPong(e);
			return !0;
		}
		get closingInfo() {
			return this.#a.closeInfo;
		}
	} };
})), oi = /* @__PURE__ */ c$2(((e, t) => {
	let { WebsocketFrameSend: n } = ni(), { opcodes: r, sendHints: i } = ei(), a = I();
	function o(e, t) {
		return new n(function(e, t) {
			switch (t) {
				case i.text:
				case i.typedArray: return new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
				case i.arrayBuffer:
				case i.blob: return new Uint8Array(e);
			}
		}(e, t)).createFrame(t === i.text ? r.TEXT : r.BINARY);
	}
	t.exports = { SendQueue: class {
		#e = new a();
		#t = !1;
		#n;
		constructor(e) {
			this.#n = e;
		}
		add(e, t, r) {
			if (r !== i.blob) {
				if (this.#t) {
					let n = {
						promise: null,
						callback: t,
						frame: o(e, r)
					};
					this.#e.push(n);
				} else if (r === i.text) {
					let { 0: r, 1: i } = n.createFastTextFrame(e);
					this.#n.cork(), this.#n.write(r), this.#n.write(i, t), this.#n.uncork();
				} else this.#n.write(o(e, r), t);
				return;
			}
			let a = {
				promise: e.arrayBuffer().then((e) => {
					a.promise = null, a.frame = o(e, r);
				}),
				callback: t,
				frame: null
			};
			this.#e.push(a), this.#t || this.#r();
		}
		async #r() {
			this.#t = !0;
			let e = this.#e;
			for (; !e.isEmpty();) {
				let t = e.shift();
				t.promise !== null && await t.promise, this.#n.write(t.frame, t.callback), t.callback = t.frame = null;
			}
			this.#t = !1;
		}
	} };
})), si = /* @__PURE__ */ c$2(((e, t) => {
	let { isArrayBuffer: r } = (/* @__PURE__ */ n())(`node:util/types`), { webidl: i } = D(), { URLSerializer: a } = T(), { environmentSettingsObject: o } = O(), { staticPropertyDescriptors: s, states: l, sentCloseFrameState: d, sendHints: f, opcodes: p } = ei(), { isConnecting: m, isEstablished: h, isClosing: g, isClosed: _, isValidSubprotocol: v, fireEvent: y, utf8Decode: b, toArrayBuffer: x, getURLRecord: S } = ti(), { establishWebSocketConnection: C, closeWebSocketConnection: w, failWebsocketConnection: E } = ri(), { ByteParser: k } = ai(), { kEnumerableProperty: A } = c(), { getGlobalDispatcher: j } = it(), { ErrorEvent: M, CloseEvent: N, createFastMessageEvent: P } = dr(), { SendQueue: F } = oi(), { WebsocketFrameSend: I } = ni(), { channels: L } = u();
	var R = class e extends EventTarget {
		#e = {
			open: null,
			error: null,
			close: null,
			message: null
		};
		#t = 0;
		#n = ``;
		#r = ``;
		#i;
		#a = {
			onConnectionEstablished: (e, t) => this.#l(e, t),
			onMessage: (e, t) => this.#u(e, t),
			onParserError: (e) => E(this.#a, null, e.message),
			onParserDrain: () => this.#d(),
			onSocketData: (e) => {
				this.#c.write(e) || this.#a.socket.pause();
			},
			onSocketError: (e) => {
				this.#a.readyState = l.CLOSING, L.socketError.hasSubscribers && L.socketError.publish(e), this.#a.socket.destroy();
			},
			onSocketClose: () => this.#f(),
			onPing: (e) => {
				L.ping.hasSubscribers && L.ping.publish({
					payload: e,
					websocket: this
				});
			},
			onPong: (e) => {
				L.pong.hasSubscribers && L.pong.publish({
					payload: e,
					websocket: this
				});
			},
			readyState: l.CONNECTING,
			socket: null,
			closeState: /* @__PURE__ */ new Set(),
			controller: null,
			wasEverConnected: !1
		};
		#o;
		#s;
		#c;
		constructor(t, n = []) {
			super(), i.util.markAsUncloneable(this);
			let r = `WebSocket constructor`;
			i.argumentLengthCheck(arguments, 1, r);
			let a = i.converters[`DOMString or sequence<DOMString> or WebSocketInit`](n, r, `options`);
			t = i.converters.USVString(t), n = a.protocols;
			let s = o.settingsObject.baseUrl, c = S(t, s);
			if (typeof n == `string` && (n = [n]), n.length !== new Set(n.map((e) => e.toLowerCase())).size || n.length > 0 && !n.every((e) => v(e))) throw new DOMException(`Invalid Sec-WebSocket-Protocol value`, `SyntaxError`);
			this.#o = new URL(c.href);
			let l = o.settingsObject;
			this.#a.controller = C(c, n, l, this.#a, a), this.#a.readyState = e.CONNECTING, this.#s = `blob`;
		}
		close(t = void 0, n = void 0) {
			i.brandCheck(this, e), t !== void 0 && (t = i.converters[`unsigned short`](t, `WebSocket.close`, `code`, i.attributes.Clamp)), n !== void 0 && (n = i.converters.USVString(n)), t ??= null, n ??= ``, w(this.#a, t, n, !0);
		}
		send(t) {
			i.brandCheck(this, e);
			let n = `WebSocket.send`;
			if (i.argumentLengthCheck(arguments, 1, n), t = i.converters.WebSocketSendData(t, n, `data`), m(this.#a.readyState)) throw new DOMException(`Sent before connected.`, `InvalidStateError`);
			if (h(this.#a.readyState) && !g(this.#a.readyState)) {
				if (typeof t == `string`) {
					let e = Buffer.from(t);
					this.#t += e.byteLength, this.#i.add(e, () => {
						this.#t -= e.byteLength;
					}, f.text);
				} else r(t) ? (this.#t += t.byteLength, this.#i.add(t, () => {
					this.#t -= t.byteLength;
				}, f.arrayBuffer)) : ArrayBuffer.isView(t) ? (this.#t += t.byteLength, this.#i.add(t, () => {
					this.#t -= t.byteLength;
				}, f.typedArray)) : i.is.Blob(t) && (this.#t += t.size, this.#i.add(t, () => {
					this.#t -= t.size;
				}, f.blob));
			}
		}
		get readyState() {
			return i.brandCheck(this, e), this.#a.readyState;
		}
		get bufferedAmount() {
			return i.brandCheck(this, e), this.#t;
		}
		get url() {
			return i.brandCheck(this, e), a(this.#o);
		}
		get extensions() {
			return i.brandCheck(this, e), this.#r;
		}
		get protocol() {
			return i.brandCheck(this, e), this.#n;
		}
		get onopen() {
			return i.brandCheck(this, e), this.#e.open;
		}
		set onopen(t) {
			i.brandCheck(this, e), this.#e.open && this.removeEventListener(`open`, this.#e.open);
			let n = i.converters.EventHandlerNonNull(t);
			n === null ? this.#e.open = null : (this.addEventListener(`open`, n), this.#e.open = t);
		}
		get onerror() {
			return i.brandCheck(this, e), this.#e.error;
		}
		set onerror(t) {
			i.brandCheck(this, e), this.#e.error && this.removeEventListener(`error`, this.#e.error);
			let n = i.converters.EventHandlerNonNull(t);
			n === null ? this.#e.error = null : (this.addEventListener(`error`, n), this.#e.error = t);
		}
		get onclose() {
			return i.brandCheck(this, e), this.#e.close;
		}
		set onclose(t) {
			i.brandCheck(this, e), this.#e.close && this.removeEventListener(`close`, this.#e.close);
			let n = i.converters.EventHandlerNonNull(t);
			n === null ? this.#e.close = null : (this.addEventListener(`close`, n), this.#e.close = t);
		}
		get onmessage() {
			return i.brandCheck(this, e), this.#e.message;
		}
		set onmessage(t) {
			i.brandCheck(this, e), this.#e.message && this.removeEventListener(`message`, this.#e.message);
			let n = i.converters.EventHandlerNonNull(t);
			n === null ? this.#e.message = null : (this.addEventListener(`message`, n), this.#e.message = t);
		}
		get binaryType() {
			return i.brandCheck(this, e), this.#s;
		}
		set binaryType(t) {
			i.brandCheck(this, e), this.#s = t !== `blob` && t !== `arraybuffer` ? `blob` : t;
		}
		#l(e, t) {
			this.#a.socket = e.socket;
			let n = this.#a.controller.dispatcher?.webSocketOptions, r = n?.maxFragments, i = n?.maxPayloadSize, a = new k(this.#a, t, {
				maxFragments: r,
				maxPayloadSize: i
			});
			a.on(`drain`, () => this.#a.onParserDrain()), a.on(`error`, (e) => this.#a.onParserError(e)), this.#c = a, this.#i = new F(e.socket), this.#a.readyState = l.OPEN;
			let o = e.headersList.get(`sec-websocket-extensions`);
			o !== null && (this.#r = o);
			let s = e.headersList.get(`sec-websocket-protocol`);
			if (s !== null && (this.#n = s), y(`open`, this), L.open.hasSubscribers) {
				let t = e.headersList.entries;
				L.open.publish({
					address: function(e) {
						return typeof e?.address == `function` ? e.address() : typeof e?.session?.socket?.address == `function` ? e.session.socket.address() : null;
					}(e.socket),
					protocol: this.#n,
					extensions: this.#r,
					websocket: this,
					handshakeResponse: {
						status: e.status,
						statusText: e.statusText,
						headers: t
					}
				});
			}
		}
		#u(e, t) {
			if (this.#a.readyState !== l.OPEN) return;
			let n;
			if (e === p.TEXT) try {
				n = b(t);
			} catch {
				E(this.#a, 1007, `Received invalid UTF-8 in text frame.`);
				return;
			}
			else e === p.BINARY && (n = this.#s === `blob` ? new Blob([t]) : x(t));
			y(`message`, this, P, {
				origin: this.#o.origin,
				data: n
			});
		}
		#d() {
			this.#a.socket.resume();
		}
		#f() {
			let e = this.#a.closeState.has(d.SENT) && this.#a.closeState.has(d.RECEIVED), t = 1005, n = ``, r = this.#c?.closingInfo;
			r && !r.error && (t = r.code ?? 1005, n = r.reason), this.#a.readyState = l.CLOSED, this.#a.closeState.has(d.RECEIVED) || (t = 1006, y(`error`, this, (e, t) => new M(e, t), { error: TypeError(n) })), y(`close`, this, (e, t) => new N(e, t), {
				wasClean: e,
				code: t,
				reason: n
			}), L.close.hasSubscribers && L.close.publish({
				websocket: this,
				code: t,
				reason: n
			});
		}
		static ping(e, t) {
			if (Buffer.isBuffer(t)) {
				if (t.length > 125) throw TypeError(`A PING frame cannot have a body larger than 125 bytes.`);
			} else if (t !== void 0) throw TypeError(`Expected buffer payload`);
			let n = e.#a.readyState;
			if (h(n) && !g(n) && !_(n)) {
				let n = new I(t);
				e.#a.socket.write(n.createFrame(p.PING));
			}
		}
	};
	let { ping: z } = R;
	Reflect.deleteProperty(R, `ping`), R.CONNECTING = R.prototype.CONNECTING = l.CONNECTING, R.OPEN = R.prototype.OPEN = l.OPEN, R.CLOSING = R.prototype.CLOSING = l.CLOSING, R.CLOSED = R.prototype.CLOSED = l.CLOSED, Object.defineProperties(R.prototype, {
		CONNECTING: s,
		OPEN: s,
		CLOSING: s,
		CLOSED: s,
		url: A,
		readyState: A,
		bufferedAmount: A,
		onopen: A,
		onerror: A,
		onclose: A,
		close: A,
		onmessage: A,
		binaryType: A,
		send: A,
		extensions: A,
		protocol: A,
		[Symbol.toStringTag]: {
			value: `WebSocket`,
			writable: !1,
			enumerable: !1,
			configurable: !0
		}
	}), Object.defineProperties(R, {
		CONNECTING: s,
		OPEN: s,
		CLOSING: s,
		CLOSED: s
	}), i.converters[`sequence<DOMString>`] = i.sequenceConverter(i.converters.DOMString), i.converters[`DOMString or sequence<DOMString>`] = function(e, t, n) {
		return i.util.Type(e) === i.util.Types.OBJECT && Symbol.iterator in e ? i.converters[`sequence<DOMString>`](e) : i.converters.DOMString(e, t, n);
	}, i.converters.WebSocketInit = i.dictionaryConverter([
		{
			key: `protocols`,
			converter: i.converters[`DOMString or sequence<DOMString>`],
			defaultValue: () => []
		},
		{
			key: `dispatcher`,
			converter: i.converters.any,
			defaultValue: () => j()
		},
		{
			key: `headers`,
			converter: i.nullableConverter(i.converters.HeadersInit)
		}
	]), i.converters[`DOMString or sequence<DOMString> or WebSocketInit`] = function(e) {
		return i.util.Type(e) === i.util.Types.OBJECT && !(Symbol.iterator in e) ? i.converters.WebSocketInit(e) : { protocols: i.converters[`DOMString or sequence<DOMString>`](e) };
	}, i.converters.WebSocketSendData = function(e) {
		return i.util.Type(e) === i.util.Types.OBJECT && (i.is.Blob(e) || i.is.BufferSource(e)) ? e : i.converters.USVString(e);
	}, t.exports = {
		WebSocket: R,
		ping: z
	};
})), ci = /* @__PURE__ */ c$2(((e, t) => {
	let { webidl: n } = D(), { validateCloseCodeAndReason: i } = ti(), { kConstruct: a } = r(), { kEnumerableProperty: o } = c();
	function s() {
		class e extends DOMException {
			get reason() {
				return ``;
			}
		}
		return new e().reason === void 0 ? new Proxy(DOMException, { construct(e, t, n) {
			let r = Reflect.construct(e, t, e);
			return Object.setPrototypeOf(r, n.prototype), r;
		} }) : DOMException;
	}
	var l = class e extends s() {
		#e;
		#t;
		constructor(e = ``, t = void 0) {
			if (e = n.converters.DOMString(e, `WebSocketError`, `message`), super(e, `WebSocketError`), t === a) return;
			t !== null && (t = n.converters.WebSocketCloseInfo(t));
			let r = t.closeCode ?? null, o = t.reason ?? ``;
			i(r, o), o.length !== 0 && r === null && (r = 1e3), this.#e = r, this.#t = o;
		}
		get closeCode() {
			return this.#e;
		}
		get reason() {
			return this.#t;
		}
		static createUnvalidatedWebSocketError(t, n, r) {
			let i = new e(t, a);
			return i.#e = n, i.#t = r, i;
		}
	};
	let { createUnvalidatedWebSocketError: u } = l;
	delete l.createUnvalidatedWebSocketError, Object.defineProperties(l.prototype, {
		closeCode: o,
		reason: o,
		[Symbol.toStringTag]: {
			value: `WebSocketError`,
			writable: !1,
			enumerable: !1,
			configurable: !0
		}
	}), n.is.WebSocketError = n.util.MakeTypeAssertion(l), t.exports = {
		WebSocketError: l,
		createUnvalidatedWebSocketError: u
	};
})), li = /* @__PURE__ */ c$2(((e, t) => {
	let { createDeferredPromise: n } = j(), { environmentSettingsObject: r } = O(), { states: i, opcodes: a, sentCloseFrameState: o } = ei(), { webidl: s } = D(), { getURLRecord: l, isValidSubprotocol: d, isEstablished: f, utf8Decode: p } = ti(), { establishWebSocketConnection: m, failWebsocketConnection: h, closeWebSocketConnection: g } = ri(), { channels: _ } = u(), { WebsocketFrameSend: v } = ni(), { ByteParser: y } = ai(), { WebSocketError: b, createUnvalidatedWebSocketError: x } = ci(), { kEnumerableProperty: S } = c(), { utf8DecodeBytes: w } = C(), T = !1;
	var E = class {
		#e;
		#t;
		#n;
		#r;
		#i;
		#a;
		#o = !1;
		#s = {
			onConnectionEstablished: (e, t) => this.#u(e, t),
			onMessage: (e, t) => this.#d(e, t),
			onParserError: (e) => h(this.#s, null, e.message),
			onParserDrain: () => this.#s.socket.resume(),
			onSocketData: (e) => {
				this.#c.write(e) || this.#s.socket.pause();
			},
			onSocketError: (e) => {
				this.#s.readyState = i.CLOSING, _.socketError.hasSubscribers && _.socketError.publish(e), this.#s.socket.destroy();
			},
			onSocketClose: () => this.#f(),
			onPing: () => {},
			onPong: () => {},
			readyState: i.CONNECTING,
			socket: null,
			closeState: /* @__PURE__ */ new Set(),
			controller: null,
			wasEverConnected: !1
		};
		#c;
		constructor(e, t = void 0) {
			T ||= (process.emitWarning(`WebSocketStream is experimental! Expect it to change at any time.`, { code: `UNDICI-WSS` }), !0), s.argumentLengthCheck(arguments, 1, `WebSocket`), e = s.converters.USVString(e), t !== null && (t = s.converters.WebSocketStreamOptions(t));
			let a = r.settingsObject.baseUrl, o = l(e, a), c = t.protocols;
			if (c.length !== new Set(c.map((e) => e.toLowerCase())).size || c.length > 0 && !c.every((e) => d(e))) throw new DOMException(`Invalid Sec-WebSocket-Protocol value`, `SyntaxError`);
			if (this.#e = o.toString(), this.#t = n(), this.#n = n(), t.signal != null) {
				let e = t.signal;
				if (e.aborted) {
					this.#t.reject(e.reason), this.#n.reject(e.reason);
					return;
				}
				e.addEventListener(`abort`, () => {
					f(this.#s.readyState) || (h(this.#s), this.#s.readyState = i.CLOSING, this.#t.reject(e.reason), this.#n.reject(e.reason), this.#o = !0);
				}, { once: !0 });
			}
			let u = r.settingsObject;
			this.#s.controller = m(o, c, u, this.#s, t);
		}
		get url() {
			return this.#e.toString();
		}
		get opened() {
			return this.#t.promise;
		}
		get closed() {
			return this.#n.promise;
		}
		close(e = void 0) {
			e !== null && (e = s.converters.WebSocketCloseInfo(e));
			let t = e.closeCode ?? null, n = e.reason;
			g(this.#s, t, n, !0);
		}
		#l(e) {
			e = s.converters.WebSocketStreamWrite(e);
			let t = n(), r = null, i = null;
			if (s.is.BufferSource(e)) r = new Uint8Array(ArrayBuffer.isView(e) ? new Uint8Array(e.buffer, e.byteOffset, e.byteLength) : e.slice()), i = a.BINARY;
			else {
				let n;
				try {
					n = s.converters.DOMString(e);
				} catch (e) {
					return t.reject(e), t.promise;
				}
				r = new TextEncoder().encode(n), i = a.TEXT;
			}
			if (!this.#s.closeState.has(o.SENT) && !this.#s.closeState.has(o.RECEIVED)) {
				let e = new v(r);
				this.#s.socket.write(e.createFrame(i), () => {
					t.resolve(void 0);
				});
			}
			return t.promise;
		}
		#u(e, t) {
			this.#s.socket = e.socket;
			let n = this.#s.controller.dispatcher?.webSocketOptions?.maxFragments, r = this.#s.controller.dispatcher?.webSocketOptions?.maxPayloadSize, a = new y(this.#s, t, {
				maxFragments: n,
				maxPayloadSize: r
			});
			a.on(`drain`, () => this.#s.onParserDrain()), a.on(`error`, (e) => this.#s.onParserError(e)), this.#c = a, this.#s.readyState = i.OPEN;
			let o = t ?? ``, s = e.headersList.get(`sec-websocket-protocol`) ?? ``, c = new ReadableStream({
				start: (e) => {
					this.#i = e;
				},
				cancel: (e) => this.#m(e)
			}), l = new WritableStream({
				start: (e) => {
					this.#a = e;
				},
				write: (e) => this.#l(e),
				close: () => g(this.#s, null, null),
				abort: (e) => this.#p(e)
			});
			this.#r = c, this.#t.resolve({
				extensions: o,
				protocol: s,
				readable: c,
				writable: l
			});
		}
		#d(e, t) {
			if (this.#s.readyState !== i.OPEN) return;
			let n;
			if (e === a.TEXT) try {
				n = p(t);
			} catch {
				h(this.#s, 1007, `Received invalid UTF-8 in text frame.`);
				return;
			}
			else e === a.BINARY && (n = new Uint8Array(t.buffer, t.byteOffset, t.byteLength));
			this.#i.enqueue(n);
		}
		#f() {
			let e = this.#s.closeState.has(o.SENT) && this.#s.closeState.has(o.RECEIVED);
			if (this.#s.readyState = i.CLOSED, this.#o) return;
			this.#s.wasEverConnected || this.#t.reject(new b(`Socket never opened`));
			let t = this.#c?.closingInfo, n = t?.code ?? 1005;
			!this.#s.closeState.has(o.SENT) && !this.#s.closeState.has(o.RECEIVED) && (n = 1006);
			let r = t?.reason == null ? `` : w(Buffer.from(t.reason));
			if (e) this.#i.close(), this.#a.error(new DOMException(`A closed WebSocketStream cannot be written to`, `InvalidStateError`)), this.#n.resolve({
				closeCode: n,
				reason: r
			});
			else {
				let e = x(`unclean close`, n, r);
				this.#i?.error(e), this.#a?.error(e), this.#n.reject(e);
			}
		}
		#p(e) {
			let t = null, n = ``;
			s.is.WebSocketError(e) && (t = e.closeCode, n = e.reason), g(this.#s, t, n);
		}
		#m(e) {
			this.#p(e);
		}
	};
	Object.defineProperties(E.prototype, {
		url: S,
		opened: S,
		closed: S,
		close: S,
		[Symbol.toStringTag]: {
			value: `WebSocketStream`,
			writable: !1,
			enumerable: !1,
			configurable: !0
		}
	}), s.converters.WebSocketStreamOptions = s.dictionaryConverter([{
		key: `protocols`,
		converter: s.sequenceConverter(s.converters.USVString),
		defaultValue: () => []
	}, {
		key: `signal`,
		converter: s.nullableConverter(s.converters.AbortSignal),
		defaultValue: () => null
	}]), s.converters.WebSocketCloseInfo = s.dictionaryConverter([{
		key: `closeCode`,
		converter: (e) => s.converters[`unsigned short`](e, s.attributes.EnforceRange)
	}, {
		key: `reason`,
		converter: s.converters.USVString,
		defaultValue: () => ``
	}]), s.converters.WebSocketStreamWrite = function(e) {
		return typeof e == `string` ? s.converters.USVString(e) : s.converters.BufferSource(e);
	}, t.exports = { WebSocketStream: E };
})), ui = /* @__PURE__ */ c$2(((e, t) => {
	t.exports = {
		isValidLastEventId: function(e) {
			return e.indexOf(`\0`) === -1;
		},
		isASCIINumber: function(e) {
			if (e.length === 0) return !1;
			for (let t = 0; t < e.length; t++) if (e.charCodeAt(t) < 48 || e.charCodeAt(t) > 57) return !1;
			return !0;
		}
	};
})), di = /* @__PURE__ */ c$2(((e, t) => {
	let r = (/* @__PURE__ */ n())(`node:buffer`), { Transform: i } = (/* @__PURE__ */ n())(`node:stream`), { isASCIINumber: a, isValidLastEventId: o } = ui(), s = [
		239,
		187,
		191
	], c = r.kStringMaxLength, l = Buffer.from(`data`), u = Buffer.from(`event`), d = Buffer.from(`id`), f = Buffer.from(`retry`);
	function p(e, t, n) {
		if (t !== n.length) return !1;
		for (let r = 0; r < t; r++) if (e[r] !== n[r]) return !1;
		return !0;
	}
	function m() {
		let e = /* @__PURE__ */ Error(`EventSource message size exceeded`);
		return e.aborted = !1, e;
	}
	t.exports = { EventSourceStream: class extends i {
		state;
		checkBOM = !0;
		crlfCheck = !1;
		eventEndCheck = !1;
		chunks = [];
		chunkIndex = 0;
		pos = 0;
		lineChunkIndex = 0;
		linePos = 0;
		lineLength = 0;
		eventSize = 0;
		eventFieldSizes = {
			data: 0,
			event: 0,
			id: 0,
			retry: 0
		};
		dataLineCount = 0;
		maxEventSize;
		maxDataLines;
		maxBufferedChunks;
		event = {
			data: void 0,
			event: void 0,
			id: void 0,
			retry: void 0
		};
		constructor(e = {}) {
			e.readableObjectMode = !0, super(e), this.state = e.eventSourceSettings || {}, this.maxEventSize = e.maxEventSize ?? c;
			let t = this.maxEventSize > 0 ? Math.min(131072, Math.max(1024, Math.floor(this.maxEventSize / 128))) : 0;
			this.maxDataLines = t, this.maxBufferedChunks = t, e.push && (this.push = e.push);
		}
		_transform(e, t, n) {
			if (e.length === 0) n();
			else if (this.maxEventSize > 0 && this.chunks.length >= this.maxBufferedChunks && e[0] !== 10 && e[0] !== 13) n(m());
			else if (this.chunks.push(e), this.checkBOM && this.handleBOM()) n();
			else {
				for (; this.hasCurrentByte();) {
					let e = this.currentByte();
					if (this.eventEndCheck) {
						if (this.crlfCheck) {
							if (e === 10) {
								this.crlfCheck = !1, this.consumeCurrentByte();
								continue;
							}
							this.crlfCheck = !1;
						}
						if (e === 10 || e === 13) {
							e === 13 && (this.crlfCheck = !0), this.consumeCurrentByte(), this.hasPendingEvent() && this.processEvent(this.event), this.clearEvent();
							continue;
						}
						this.eventEndCheck = !1;
					} else if (e === 10 || e === 13) {
						e === 13 && (this.crlfCheck = !0);
						try {
							this.parseLine(this.readLine(), this.event);
						} catch (e) {
							n(e);
							return;
						}
						this.consumeCurrentByte(), this.eventEndCheck = !0;
					} else {
						if (this.maxEventSize > 0 && ++this.lineLength > this.maxEventSize + 7) {
							n(m());
							return;
						}
						this.advanceCursor();
					}
				}
				n();
			}
		}
		_destroy(e, t) {
			this.chunks.length = 0, this.clearEvent(), super._destroy(e, t);
		}
		parseLine(e, t) {
			if (e.length === 0) return;
			let n = e.indexOf(58);
			if (n === 0) return;
			let r = e.length, i = e.length;
			if (n !== -1 && (r = n, i = n + 1, e[i] === 32 && ++i), p(e, r, l)) {
				if (this.maxEventSize > 0 && this.dataLineCount >= this.maxDataLines) throw m();
				let n = e.length - i, r = this.eventFieldSizes.data + (t.data === void 0 ? 0 : 1) + n;
				this.setEventFieldSize(`data`, r);
				let a = e.toString(`utf8`, i);
				t.data === void 0 ? t.data = a : t.data += `
${a}`, this.dataLineCount++;
			} else p(e, r, f) ? function(e, t) {
				if (t >= e.length) return !1;
				for (let n = t; n < e.length; n++) if (e[n] < 48 || e[n] > 57) return !1;
				return !0;
			}(e, i) && (this.setEventFieldSize(`retry`, e.length - i), t.retry = e.toString(`utf8`, i)) : p(e, r, d) ? function(e, t) {
				for (let n = t; n < e.length; n++) if (e[n] === 0) return !1;
				return !0;
			}(e, i) && (this.setEventFieldSize(`id`, e.length - i), t.id = e.toString(`utf8`, i)) : p(e, r, u) && i < e.length && (this.setEventFieldSize(`event`, e.length - i), t.event = e.toString(`utf8`, i));
		}
		setEventFieldSize(e, t) {
			let n = this.eventSize - this.eventFieldSizes[e] + t;
			if (this.maxEventSize > 0 && n > this.maxEventSize) throw m();
			this.eventSize = n, this.eventFieldSizes[e] = t;
		}
		processEvent(e) {
			e.retry && a(e.retry) && (this.state.reconnectionTime = parseInt(e.retry, 10)), e.id !== void 0 && o(e.id) && (this.state.lastEventId = e.id), e.data !== void 0 && this.push({
				type: e.event || `message`,
				options: {
					data: e.data,
					lastEventId: this.state.lastEventId,
					origin: this.state.origin
				}
			});
		}
		clearEvent() {
			this.event.data = void 0, this.event.event = void 0, this.event.id = void 0, this.event.retry = void 0, this.eventSize = 0, this.dataLineCount = 0, this.eventFieldSizes.data = 0, this.eventFieldSizes.event = 0, this.eventFieldSizes.id = 0, this.eventFieldSizes.retry = 0;
		}
		hasPendingEvent() {
			return this.event.data !== void 0 || this.event.event !== void 0 || this.event.id !== void 0 || this.event.retry !== void 0;
		}
		hasCurrentByte() {
			return this.chunkIndex < this.chunks.length && this.pos < this.chunks[this.chunkIndex].length;
		}
		currentByte() {
			return this.chunks[this.chunkIndex][this.pos];
		}
		consumeCurrentByte() {
			this.advanceCursor(), this.syncLineStartToCursor();
		}
		advanceCursor() {
			for (this.pos++; this.chunkIndex < this.chunks.length && this.pos >= this.chunks[this.chunkIndex].length;) this.chunkIndex++, this.pos = 0;
		}
		syncLineStartToCursor() {
			this.lineChunkIndex = this.chunkIndex, this.linePos = this.pos, this.lineLength = 0, this.dropConsumedChunks();
		}
		dropConsumedChunks() {
			if (this.lineChunkIndex > 0) {
				let e = this.lineChunkIndex;
				this.chunks.splice(0, e), this.lineChunkIndex = 0, this.chunkIndex -= e;
			}
			this.chunkIndex === this.chunks.length && (this.chunks.length = 0, this.chunkIndex = 0, this.pos = 0, this.lineChunkIndex = 0, this.linePos = 0);
		}
		readLine() {
			if (this.lineChunkIndex === this.chunkIndex) return this.chunks[this.chunkIndex].subarray(this.linePos, this.pos);
			let e = [], t = 0;
			for (let n = this.lineChunkIndex; n <= this.chunkIndex; n++) {
				let r = this.chunks[n], i = n === this.lineChunkIndex ? this.linePos : 0, a = n === this.chunkIndex ? this.pos : r.length, o = r.subarray(i, a);
				t += o.length, e.push(o);
			}
			return Buffer.concat(e, t);
		}
		peekBufferedByte(e) {
			let t = this.lineChunkIndex, n = this.linePos;
			for (; t < this.chunks.length;) {
				let r = this.chunks[t], i = r.length - n;
				if (e < i) return r[n + e];
				e -= i, t++, n = 0;
			}
		}
		discardLeadingBytes(e) {
			for (; e > 0 && this.lineChunkIndex < this.chunks.length;) {
				let t = this.chunks[this.lineChunkIndex].length - this.linePos;
				e < t ? (this.linePos += e, e = 0) : (e -= t, this.lineChunkIndex++, this.linePos = 0);
			}
			this.chunkIndex = this.lineChunkIndex, this.pos = this.linePos, this.dropConsumedChunks();
		}
		handleBOM() {
			let e = this.peekBufferedByte(0), t = this.peekBufferedByte(1), n = this.peekBufferedByte(2);
			return t === void 0 ? (e === s[0] || (this.checkBOM = !1), !0) : n === void 0 ? e === s[0] && t === s[1] || (this.checkBOM = !1, !1) : (e === s[0] && t === s[1] && n === s[2] && this.discardLeadingBytes(3), this.checkBOM = !1, !this.hasCurrentByte());
		}
	} };
})), ea = /* @__PURE__ */ c$2(((e, t) => {
	let { pipeline: r } = (/* @__PURE__ */ n())(`node:stream`), { fetching: i } = rr(), { makeRequest: a } = tr(), { webidl: o } = D(), { EventSourceStream: s } = di(), { parseMIMEType: l } = T(), { createFastMessageEvent: u } = dr(), { isNetworkError: d } = er(), { isValidHeaderValue: f, kEnumerableProperty: p } = c(), { environmentSettingsObject: m } = O(), { getGlobalDispatcher: h } = it(), { isomorphicDecode: g } = w(), _ = new TextEncoder(), v = !1;
	var y = class e extends EventTarget {
		#e = {
			open: null,
			error: null,
			message: null
		};
		#t;
		#n = !1;
		#r = 0;
		#i = null;
		#a = null;
		#o;
		#s;
		constructor(e, t = {}) {
			super(), o.util.markAsUncloneable(this);
			let n = `EventSource constructor`;
			o.argumentLengthCheck(arguments, 1, n), v || (v = !0, process.emitWarning(`EventSource is experimental, expect them to change at any time.`, { code: `UNDICI-ES` })), e = o.converters.USVString(e), t = o.converters.EventSourceInitDict(t, n, `eventSourceInitDict`), this.#o = t.node.dispatcher || t.dispatcher, this.#s = {
				lastEventId: ``,
				reconnectionTime: t.node.reconnectionTime
			};
			let r = m, i;
			try {
				i = new URL(e, r.settingsObject.baseUrl), this.#s.origin = i.origin;
			} catch (e) {
				throw new DOMException(e, `SyntaxError`);
			}
			this.#t = i.href;
			let s = `anonymous`;
			t.withCredentials === !0 && (s = `use-credentials`, this.#n = !0);
			let c = {
				redirect: `follow`,
				keepalive: !0,
				mode: `cors`,
				credentials: s === `anonymous` ? `same-origin` : `omit`,
				referrer: `no-referrer`
			};
			c.client = m.settingsObject, c.headersList = [[`accept`, {
				name: `accept`,
				value: `text/event-stream`
			}]], c.cache = `no-store`, c.initiator = `other`, c.urlList = [new URL(this.#t)], this.#i = a(c), this.#c();
		}
		get readyState() {
			return this.#r;
		}
		get url() {
			return this.#t;
		}
		get withCredentials() {
			return this.#n;
		}
		#c() {
			if (this.#r === 2) return;
			this.#r = 0;
			let e = {
				request: this.#i,
				dispatcher: this.#o
			};
			e.processResponseEndOfBody = (e) => {
				if (!d(e)) return this.#l();
			}, e.processResponse = (e) => {
				if (d(e)) {
					if (e.aborted) {
						this.close(), this.dispatchEvent(new Event(`error`));
						return;
					}
					this.#l();
					return;
				}
				let t = e.headersList.get(`content-type`, !0), n = t === null ? `failure` : l(t), i = n !== `failure` && n.essence === `text/event-stream`;
				if (e.status !== 200 || i === !1) {
					this.close(), this.dispatchEvent(new Event(`error`));
					return;
				}
				this.#r = 1, this.dispatchEvent(new Event(`open`)), this.#s.origin = e.urlList[e.urlList.length - 1].origin;
				let a = new s({
					eventSourceSettings: this.#s,
					maxEventSize: this.#o.eventSourceOptions?.maxEventSize,
					push: (e) => {
						this.dispatchEvent(u(e.type, e.options));
					}
				});
				r(e.body.stream, a, (e) => {
					e?.aborted === !1 && (this.close(), this.dispatchEvent(new Event(`error`)));
				});
			}, this.#a = i(e);
		}
		#l() {
			this.#r !== 2 && (this.#r = 0, this.dispatchEvent(new Event(`error`)), setTimeout(() => {
				if (this.#r === 0) {
					if (this.#i.headersList.delete(`last-event-id`, !0), this.#s.lastEventId.length) {
						let e = g(_.encode(this.#s.lastEventId));
						f(e) && this.#i.headersList.set(`last-event-id`, e, !0);
					}
					this.#c();
				}
			}, this.#s.reconnectionTime)?.unref());
		}
		close() {
			o.brandCheck(this, e), this.#r !== 2 && (this.#r = 2, this.#a.abort(), this.#i = null);
		}
		get onopen() {
			return this.#e.open;
		}
		set onopen(e) {
			this.#e.open && this.removeEventListener(`open`, this.#e.open);
			let t = o.converters.EventHandlerNonNull(e);
			t === null ? this.#e.open = null : (this.addEventListener(`open`, t), this.#e.open = e);
		}
		get onmessage() {
			return this.#e.message;
		}
		set onmessage(e) {
			this.#e.message && this.removeEventListener(`message`, this.#e.message);
			let t = o.converters.EventHandlerNonNull(e);
			t === null ? this.#e.message = null : (this.addEventListener(`message`, t), this.#e.message = e);
		}
		get onerror() {
			return this.#e.error;
		}
		set onerror(e) {
			this.#e.error && this.removeEventListener(`error`, this.#e.error);
			let t = o.converters.EventHandlerNonNull(e);
			t === null ? this.#e.error = null : (this.addEventListener(`error`, t), this.#e.error = e);
		}
	};
	let b = {
		CONNECTING: {
			__proto__: null,
			configurable: !1,
			enumerable: !0,
			value: 0,
			writable: !1
		},
		OPEN: {
			__proto__: null,
			configurable: !1,
			enumerable: !0,
			value: 1,
			writable: !1
		},
		CLOSED: {
			__proto__: null,
			configurable: !1,
			enumerable: !0,
			value: 2,
			writable: !1
		}
	};
	Object.defineProperties(y, b), Object.defineProperties(y.prototype, b), Object.defineProperties(y.prototype, {
		close: p,
		onerror: p,
		onmessage: p,
		onopen: p,
		readyState: p,
		url: p,
		withCredentials: p
	}), o.converters.EventSourceInitDict = o.dictionaryConverter([
		{
			key: `withCredentials`,
			converter: o.converters.boolean,
			defaultValue: () => !1
		},
		{
			key: `dispatcher`,
			converter: o.converters.any,
			defaultValue: () => h()
		},
		{
			key: `node`,
			converter: o.dictionaryConverter([{
				key: `reconnectionTime`,
				converter: o.converters[`unsigned long`],
				defaultValue: () => 3e3
			}, {
				key: `dispatcher`,
				converter: o.converters.any
			}]),
			defaultValue: () => ({})
		}
	]), t.exports = {
		EventSource: y,
		defaultReconnectionTime: 3e3
	};
})), t = /* @__PURE__ */ c$2(((e, t) => {
	var n = import.meta.filename;
	let i = F(), o = p(), s = R(), l = z(), u = B(), d = V(), f = W$1(), m = U(), h = G$1(), _ = te(), v = q$1(), y = a(), b = c(), { InvalidArgumentError: x } = y, C = oe(), w = g(), E = le(), { MockCallHistory: D, MockCallHistoryLog: O } = ue(), A = tt(), j = de(), M = $$1(), N = se(), P = K$1(), { getGlobalDispatcher: I, setGlobalDispatcher: L } = it(), H = at(), ee = ot();
	Object.assign(o.prototype, C), t.exports.Dispatcher = o, t.exports.Client = i, t.exports.Pool = s, t.exports.BalancedPool = l, t.exports.RoundRobinPool = u, t.exports.Agent = d, t.exports.ProxyAgent = f, t.exports.Socks5ProxyAgent = m, t.exports.EnvHttpProxyAgent = h, t.exports.RetryAgent = _, t.exports.H2CClient = v, t.exports.RetryHandler = P, t.exports.DecoratorHandler = H, t.exports.RedirectHandler = ee, t.exports.interceptors = {
		redirect: st(),
		responseError: ct(),
		retry: lt(),
		dump: ut(),
		dns: dt(),
		cache: on(),
		decompress: sn(),
		deduplicate: ln()
	}, t.exports.cacheStores = { MemoryCacheStore: rn() };
	let J = un();
	function Y(e) {
		return (t, n, r) => {
			if (typeof n == `function` && (r = n, n = null), !t || typeof t != `string` && typeof t != `object` && !(t instanceof URL)) throw new x(`invalid url`);
			if (n != null && typeof n != `object`) throw new x(`invalid opts`);
			if (n && n.path != null) {
				if (typeof n.path != `string`) throw new x(`invalid opts.path`);
				let e = n.path;
				n.path.startsWith(`/`) || (e = `/${e}`), t = new URL(b.parseOrigin(t).origin + e);
			} else n ||= typeof t == `object` ? t : {}, t = b.parseURL(t);
			let { agent: i, dispatcher: a = I() } = n;
			if (i) throw new x(`unsupported opts.agent. Did you mean opts.client?`);
			return e.call(a, {
				...n,
				origin: t.origin,
				path: t.search ? `${t.pathname}${t.search}` : t.pathname,
				method: n.method || (n.body ? `PUT` : `GET`)
			}, r);
		};
	}
	t.exports.cacheStores.SqliteCacheStore = J, t.exports.buildConnector = w, t.exports.errors = y, t.exports.util = {
		parseHeaders: b.parseHeaders,
		headerNameToString: b.headerNameToString
	}, t.exports.setGlobalDispatcher = L, t.exports.getGlobalDispatcher = I;
	let ne = rr().fetch, re = n === void 0 ? void 0 : n;
	function ie(e, t) {
		if (!e || typeof e != `object`) return;
		let n = typeof e.stack == `string` ? e.stack : ``, r = t.replace(/\\/g, `/`);
		if (n && (n.includes(t) || n.includes(r))) return;
		let i = {};
		if (Error.captureStackTrace(i, ie), !i.stack) return;
		let a = i.stack.split(`
`).slice(1).join(`
`);
		e.stack = n ? `${n}
${a}` : i.stack;
	}
	t.exports.fetch = function(e, n = void 0) {
		return ne(e, n).catch((e) => {
			throw re ? ie(e, re) : e && typeof e == `object` && Error.captureStackTrace(e, t.exports.fetch), e;
		});
	}, t.exports.Headers = dn().Headers, t.exports.Response = er().Response, t.exports.Request = tr().Request, t.exports.FormData = k().FormData;
	let { setGlobalOrigin: ae, getGlobalOrigin: X } = S();
	t.exports.setGlobalOrigin = ae, t.exports.getGlobalOrigin = X;
	let { CacheStorage: Z } = or$1(), { kConstruct: Q } = r();
	t.exports.caches = new Z(Q);
	let { deleteCookie: ce, getCookies: et, getSetCookies: nt, setCookie: rt, parseCookie: en } = ur();
	t.exports.deleteCookie = ce, t.exports.getCookies = et, t.exports.getSetCookies = nt, t.exports.setCookie = rt, t.exports.parseCookie = en;
	let { parseMIMEType: tn, serializeAMimeType: nn } = T();
	t.exports.parseMIMEType = tn, t.exports.serializeAMimeType = nn;
	let { CloseEvent: an, ErrorEvent: cn, MessageEvent: nr } = dr(), { WebSocket: ir, ping: ar } = si();
	t.exports.WebSocket = ir, t.exports.CloseEvent = an, t.exports.ErrorEvent = cn, t.exports.MessageEvent = nr, t.exports.ping = ar, t.exports.WebSocketStream = li().WebSocketStream, t.exports.WebSocketError = ci().WebSocketError, t.exports.request = Y(C.request), t.exports.stream = Y(C.stream), t.exports.pipeline = Y(C.pipeline), t.exports.connect = Y(C.connect), t.exports.upgrade = Y(C.upgrade), t.exports.MockClient = E, t.exports.MockCallHistory = D, t.exports.MockCallHistoryLog = O, t.exports.MockPool = j, t.exports.MockAgent = A, t.exports.SnapshotAgent = M, t.exports.mockErrors = N;
	let { EventSource: sr } = ea();
	t.exports.EventSource = sr, t.exports.install = function() {
		globalThis.fetch = t.exports.fetch, globalThis.Headers = t.exports.Headers, globalThis.Response = t.exports.Response, globalThis.Request = t.exports.Request, globalThis.FormData = t.exports.FormData, globalThis.WebSocket = t.exports.WebSocket, globalThis.CloseEvent = t.exports.CloseEvent, globalThis.ErrorEvent = t.exports.ErrorEvent, globalThis.MessageEvent = t.exports.MessageEvent, globalThis.EventSource = t.exports.EventSource;
	};
}));
function to() {
	let e = createRequire(import.meta.url);
	return to = () => e, e;
}
const ro = e(`@workflow/world-local//buildTargetWarnings`, 1, () => ({ warnedAboutVercelDeployment: !1 }));
function io(e, t = 10) {
	let n = parseInt(e, t);
	if (!Number.isNaN(n) && n >= 0 && n <= 65535) return n;
}
function ao(e, t) {
	let n = [], r = e.trim().split(`
`);
	for (let e of r) {
		let r = e.trim().split(/\s+/);
		if (r.length < 5 || r[0]?.toUpperCase() !== `TCP`) continue;
		let [, i, , a, o] = r;
		if (a?.toUpperCase() !== `LISTENING` || o !== t.toString()) continue;
		let s = i.lastIndexOf(`:`);
		if (s === -1) continue;
		let c = io(i.slice(s + 1));
		c !== void 0 && !n.includes(c) && n.push(c);
	}
	return n;
}
const oo = promisify(execFile);
function so(e, t = 10) {
	let n = parseInt(e, t);
	if (!Number.isNaN(n) && n >= 0 && n <= 65535) return n;
}
const co = ((e, t) => e.join(t))([``, `proc`], `/`);
async function lo(e) {
	let t = [`${co}/net/tcp`, `${co}/net/tcp6`], n = [], r = /* @__PURE__ */ new Set(), i = `${co}/${e}/fd`;
	try {
		let e = (await readdir(i)).sort((e, t) => Number.parseInt(e, 10) - Number.parseInt(t, 10)), t = await Promise.allSettled(e.map(async (e) => (await readlink(`${i}/${e}`)).match(/^socket:\[(\d+)\]$/)?.[1] ?? null));
		for (let e of t) e.status === `fulfilled` && e.value && (n.push(e.value), r.add(e.value));
	} catch {
		return [];
	}
	if (n.length === 0) return [];
	let a = /* @__PURE__ */ new Map();
	for (let e of t) try {
		let t = (await readFile(
			/* turbopackIgnore: true */
			e,
			`utf8`
		)).split(`
`).slice(1);
		for (let e of t) {
			if (!e.trim()) continue;
			let t = e.trim().split(/\s+/);
			if (t.length < 10) continue;
			let n = t[1], i = t[3], o = t[9];
			if (!n || i !== `0A` || !o || !r.has(o)) continue;
			let s = n.indexOf(`:`);
			if (s === -1) continue;
			let c = n.slice(s + 1);
			if (!c) continue;
			let l = so(c, 16);
			l !== void 0 && a.set(o, l);
		}
	} catch {}
	let o = [];
	for (let e of n) {
		let t = a.get(e);
		t !== void 0 && o.push(t);
	}
	return o;
}
async function uo(e) {
	try {
		let { stdout: t } = await oo(`lsof`, [
			`-a`,
			`-i`,
			`-P`,
			`-n`,
			`-p`,
			e.toString()
		]), n = [], r = t.split(`
`);
		for (let e of r) if (e.includes(`LISTEN`)) {
			let t = e.trim().split(/\s+/)[8];
			if (t) {
				let e = t.lastIndexOf(`:`);
				if (e !== -1) {
					let r = so(t.slice(e + 1));
					r !== void 0 && n.push(r);
				}
			}
		}
		return n;
	} catch {
		return [];
	}
}
async function es(e) {
	try {
		let { stdout: t } = await oo(`cmd`, [`/c`, `netstat -ano | findstr LISTENING`]);
		return ao(t, e);
	} catch {
		return [];
	}
}
async function ts() {
	let { pid: e, platform: t } = process;
	try {
		switch (t) {
			case `linux`: return await lo(e);
			case `darwin`: return await uo(e);
			case `win32`: return await es(e);
			default: return [];
		}
	} catch (e) {
		return o$1(`[getAllPorts] Detection failed:`, e), [];
	}
}
const ns = `/.well-known/workflow/v1/flow?__health`;
async function rs(e, t = {}) {
	let { endpoint: n = ns, timeout: r = 500 } = t, i = new AbortController(), a = setTimeout(() => i.abort(), r);
	try {
		return (await fetch(`http://localhost:${e}${n}`, {
			method: `HEAD`,
			signal: i.signal
		})).status;
	} catch {
		return;
	} finally {
		clearTimeout(a);
	}
}
const is = e(`@workflow/utils//workflowPortFallback`, 1, () => ({ warned: !1 }));
async function as(e = {}) {
	let { probeSinglePort: t = !1, ...n } = e, r = await ts();
	if (r.length === 0) return {
		port: void 0,
		confirmed: !1
	};
	if (r.length === 1 && !t) return {
		port: r[0],
		confirmed: !1
	};
	let i = await Promise.all(r.map(async (e) => ({
		port: e,
		status: await rs(e, n)
	}))), a = i.find((e) => e.status === 200);
	if (a) return {
		port: a.port,
		confirmed: !0
	};
	let o = i.every((e) => e.status !== void 0);
	if (r.length > 1 && o && !is.warned) {
		is.warned = !0;
		let e = i.map((e) => `${e.port} (HTTP ${e.status})`).join(`, `);
		console.warn(`[workflow] This process listens on ports ${e}, and none answered the workflow health check (${n.endpoint ?? ns}) with 200, so workflow requests go to port ${r[0]}. If that is not your app's port (queue deliveries fail with 404, or webhook URLs point elsewhere), set the PORT environment variable to it: PORT sets the port of both queue deliveries and webhook URLs. WORKFLOW_LOCAL_BASE_URL sets only where queue deliveries go.`);
	} else o$1(`[detectWorkflowPort] No port answered the health check, falling back to the first:`, i);
	return {
		port: r[0],
		confirmed: !1
	};
}
async function os(e) {
	return (await as(e)).port;
}
const ss = function(e) {
	let t = { get value() {
		let n = e();
		return Object.defineProperty(t, "value", { value: n }), n;
	} };
	return t;
}(() => ({
	dataDir: process.env.WORKFLOW_LOCAL_DATA_DIR || `.workflow-data`,
	baseUrl: process.env.WORKFLOW_LOCAL_BASE_URL
}));
function cs(e) {
	return e.baseUrl || process.env.WORKFLOW_LOCAL_BASE_URL || y$2(`http://localhost`);
}
async function ls(e) {
	if (e.baseUrl) return e.baseUrl;
	if (process.env.WORKFLOW_LOCAL_BASE_URL) return process.env.WORKFLOW_LOCAL_BASE_URL;
	if (typeof e.port == `number`) return y$2(`http://localhost:${e.port}`);
	if (process.env.PORT) return y$2(`http://localhost:${process.env.PORT}`);
	let t = await os({ endpoint: S$1() });
	if (t) return y$2(`http://localhost:${t}`);
	throw Error(`Unable to resolve base URL for workflow queue.`);
}
function us(e, t) {
	let n = this[e];
	return n instanceof Date ? {
		__type: `Date`,
		value: n.toISOString()
	} : t instanceof Uint8Array ? {
		__type: `Uint8Array`,
		data: Buffer.from(t.buffer, t.byteOffset, t.byteLength).toString(`base64`)
	} : t;
}
function ds(e, t) {
	if (typeof t == `object` && t) {
		if (t.__type === `Uint8Array` && typeof t.data == `string`) return new Uint8Array(Buffer.from(t.data, `base64`));
		if (t.__type === `Date` && typeof t.value == `string`) return new Date(t.value);
	}
	return t;
}
function y(e) {
	return JSON.stringify(e, us);
}
function W(e) {
	return JSON.parse(String(e), ds);
}
function ec(e, t) {
	return t instanceof Uint8Array ? {
		__type: `Uint8Array`,
		data: Buffer.from(t).toString(`base64`)
	} : t;
}
function tc(e, t) {
	return typeof t == `object` && t && t.__type === `Uint8Array` && typeof t.data == `string` ? new Uint8Array(Buffer.from(t.data, `base64`)) : t;
}
const nc = [
	`runs`,
	`events`,
	`steps`,
	`hooks`,
	`waits`,
	`streams`,
	`snapshots`,
	`.locks`
];
function rc(e) {
	return nc.filter((t) => {
		try {
			return a$3.statSync(
				/* turbopackIgnore: true */
				n$1.join(
					/* turbopackIgnore: true */
					e,
					t
				)
			).isDirectory();
		} catch {
			return !1;
		}
	});
}
async function ic(e, t) {
	let n = rc(e).map((t) => n$1.join(
		/* turbopackIgnore: true */
		e,
		t
	));
	if (t === void 0) {
		await Promise.all(n.map((e) => rm(e, {
			recursive: !0,
			force: !0,
			maxRetries: 5
		})));
		return;
	}
	let r = [`.${t}.json`, `.${t}.bin`], i = (e) => e.code === `ENOENT`, a = (e) => ac(() => rmdir(e)).catch((e) => {
		if (!(i(e) || e.code === `ENOTEMPTY`)) throw e;
	}), o = [], s = async (e) => {
		let t;
		try {
			t = await ac(() => readdir(e, { withFileTypes: !0 }));
		} catch (e) {
			if (i(e)) return !1;
			throw e;
		}
		let n = 0;
		for (let o of t) {
			let t = n$1.join(
				/* turbopackIgnore: true */
				e,
				o.name
			);
			o.isDirectory() ? await s(t) ? await a(t) : n++ : o.isFile() && r.some((e) => o.name.endsWith(e)) ? await ac(() => unlink(t)).catch((e) => {
				if (!i(e)) throw e;
			}) : n++;
		}
		return n > 0 && o.push(e), n === 0;
	};
	for (let e of n) await s(e) && await a(e);
	for (let e of o) await a(e);
}
async function ac(e) {
	for (let t = 1;; t++) {
		try {
			return await e();
		} catch (e) {
			let n = e.code;
			if (n !== `EPERM` && n !== `EBUSY` || t === 20) throw e;
		}
		await setTimeout$1(t * 10);
	}
}
var oc = class extends Error {
	constructor(e) {
		super(`@workflow/world-local needs a built-in SQLite driver: Node.js 22.13 or later (node:sqlite), or Bun (bun:sqlite). This runtime is ${function() {
			let e = process.versions.bun;
			return e ? `Bun ${e}` : `Node.js ${process.versions.node}`;
		}()}.`, { cause: e }), this.name = `SqliteUnavailableError`;
	}
};
function sc() {
	return typeof process.versions.bun == `string`;
}
function cc(e) {
	let t = process.getBuiltinModule;
	if (typeof t == `function`) {
		let n = t.call(process, e);
		if (n) return n;
	}
	let n = typeof import.meta.url == `string` && import.meta.url ? import.meta.url : `file://${process.cwd()}/`;
	return createRequire(n)(e);
}
function lc(e) {
	let t = process.emitWarning;
	process.emitWarning = function(e, ...n) {
		let r = typeof n[0] == `string` ? n[0] : n[0]?.type ?? (e instanceof Error ? e.name : void 0), i = e instanceof Error ? e.message : e;
		if (!(r === `ExperimentalWarning` && /sqlite/i.test(String(i)))) return t.call(this, e, ...n);
	};
	try {
		return e();
	} finally {
		process.emitWarning = t;
	}
}
function uc(e) {
	for (let t = 0; t < e.length; t++) {
		let n = e[t];
		n === void 0 ? e[t] = null : typeof n == `boolean` && (e[t] = +!!n);
	}
	return e;
}
function dc(e) {
	let t;
	try {
		if (sc()) {
			let { Database: n } = cc(`bun:sqlite`);
			t = new n(e, { create: !0 });
		} else {
			let { DatabaseSync: n } = lc(() => cc(`node:sqlite`));
			t = new n(e);
		}
	} catch (e) {
		throw e instanceof Error && /No such built-in module|Cannot find module|ERR_UNKNOWN_BUILTIN_MODULE/.test(`${e.code ?? ``} ${e.message}`) ? new oc(e) : e;
	}
	let n = /* @__PURE__ */ new Map();
	return {
		exec: (e) => t.exec(e),
		prepare(e) {
			let r = n.get(e);
			if (!r) {
				let i = t.prepare(e);
				r = {
					native: i,
					wrapped: function(e) {
						return {
							run: (...t) => e.run(...uc(t)),
							get: (...t) => e.get(...uc(t)) ?? void 0,
							all: (...t) => e.all(...uc(t))
						};
					}(i)
				}, n.set(e, r);
			}
			return r.wrapped;
		},
		close() {
			for (let { native: e } of n.values()) e.finalize?.();
			n.clear(), t.close();
		}
	};
}
const G = [
	`
  CREATE TABLE runs (
    run_id TEXT PRIMARY KEY,
    tag TEXT,
    workflow_name TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    -- The highest event position in the run's log.
    seq INTEGER NOT NULL DEFAULT 0,
    -- The in-band writer fence (spec 9): positions accepted from in-band
    -- writes, run_created included.
    seq_in_band INTEGER NOT NULL DEFAULT 1,
    doc TEXT NOT NULL
  );
  CREATE INDEX runs_by_created ON runs (created_at, run_id);
  CREATE INDEX runs_by_status ON runs (status, created_at);

  CREATE TABLE events (
    run_id TEXT NOT NULL,
    seq INTEGER NOT NULL,
    event_type TEXT NOT NULL,
    correlation_id TEXT,
    doc TEXT NOT NULL,
    PRIMARY KEY (run_id, seq)
  ) WITHOUT ROWID;
  -- Named by INDEXED BY in storage/store.ts: dropping or renaming it breaks correlation lookups.
  CREATE INDEX events_by_correlation ON events (run_id, correlation_id, seq);

  CREATE TABLE steps (
    run_id TEXT NOT NULL,
    step_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    doc TEXT NOT NULL,
    PRIMARY KEY (run_id, step_id)
  ) WITHOUT ROWID;

  CREATE TABLE waits (
    run_id TEXT NOT NULL,
    wait_id TEXT NOT NULL,
    doc TEXT NOT NULL,
    PRIMARY KEY (run_id, wait_id)
  ) WITHOUT ROWID;

  -- Live hooks, and hooks kept past their run's end by token retention.
  CREATE TABLE hooks (
    hook_id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL,
    token TEXT NOT NULL,
    tag TEXT,
    created_at INTEGER NOT NULL,
    doc TEXT NOT NULL
  );
  CREATE INDEX hooks_by_run ON hooks (run_id);
  CREATE INDEX hooks_by_token ON hooks (token);
  CREATE INDEX hooks_by_created ON hooks (created_at, hook_id);

  -- Hooks whose disposal committed: disposal is permanent. A forced claim
  -- names the hook that took the token.
  CREATE TABLE hook_disposals (
    hook_id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL,
    force_claimed_by TEXT
  );
  CREATE INDEX hook_disposals_by_run ON hook_disposals (run_id);

  -- Token ownership, unique across runs. A row outlives its hook's run while
  -- the hook's token retention lasts.
  CREATE TABLE hook_tokens (
    token TEXT PRIMARY KEY,
    hook_id TEXT NOT NULL,
    run_id TEXT NOT NULL,
    retention_until INTEGER
  );
  CREATE INDEX hook_tokens_by_run ON hook_tokens (run_id);

  -- hook_received deduplication on (runId, resumeId).
  CREATE TABLE hook_resumes (
    run_id TEXT NOT NULL,
    resume_id TEXT NOT NULL,
    hook_id TEXT NOT NULL,
    seq INTEGER NOT NULL,
    payload_digest TEXT,
    PRIMARY KEY (run_id, resume_id)
  ) WITHOUT ROWID;

  -- A refused start({ hook }) candidate: its decision is permanent.
  CREATE TABLE start_hook_rejections (
    run_id TEXT PRIMARY KEY,
    tag TEXT,
    token TEXT NOT NULL,
    conflicting_run_id TEXT NOT NULL
  );

  CREATE TABLE stream_chunks (
    name TEXT NOT NULL,
    idx INTEGER NOT NULL,
    run_id TEXT,
    tag TEXT,
    data BLOB,
    eof INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (name, idx)
  ) WITHOUT ROWID;
  CREATE INDEX stream_chunks_by_run ON stream_chunks (run_id);

  CREATE TABLE snapshots (
    run_id TEXT PRIMARY KEY,
    envelope BLOB NOT NULL
  );
  `,
	`
  -- experimental_rateLimit(): each key's next free slot (GCRA's tat), in
  -- epoch microseconds. Keys are scoped to the World's tag ('' untagged),
  -- like everything else a tagged World sees.
  CREATE TABLE rate_limits (
    tag TEXT NOT NULL,
    key TEXT NOT NULL,
    tat_us INTEGER NOT NULL,
    PRIMARY KEY (tag, key)
  ) WITHOUT ROWID;
  `,
	`
  -- experimental_lock(): each key's state (its open calls and its counters,
  -- a LockKeyState as codec.encode writes it). Keys are scoped
  -- to the World's tag ('' untagged), as rate_limits keys are. A row is
  -- never deleted, even once the key has no open calls: its lastToken keeps
  -- the key's fencing tokens increasing.
  CREATE TABLE locks (
    tag TEXT NOT NULL,
    key TEXT NOT NULL,
    state TEXT NOT NULL,
    PRIMARY KEY (tag, key)
  ) WITHOUT ROWID;

  -- Every lock call a run made: the key it is on, so a run that ends finds
  -- the calls to reclaim, what it asked for, and how it ended once it did
  -- (closed_reason, the fencing_token it got, closed_at_ms). Kept with its
  -- run rather than in its key's state, so a key's state holds only its open
  -- calls and a retry, a replay or a late release still finds its answer.
  CREATE TABLE lock_calls (
    run_id TEXT NOT NULL,
    correlation_id TEXT NOT NULL,
    tag TEXT NOT NULL,
    key TEXT NOT NULL,
    concurrency INTEGER NOT NULL,
    lease_ttl_ms INTEGER NOT NULL,
    closed_reason TEXT,
    fencing_token INTEGER,
    closed_at_ms INTEGER,
    PRIMARY KEY (run_id, correlation_id)
  ) WITHOUT ROWID;
  `
];
G.length;
var el = class extends Error {
	schemaVersion;
	constructor(e) {
		super(`[world-local] The workflow database was written by a newer version of @workflow/world-local (schema ${e}; this version knows schema ${G.length}). Upgrade @workflow/world-local, or delete the data directory to start over.`), this.name = `NewerSchemaError`, this.schemaVersion = e;
	}
};
function tl(e) {
	let t = Number(e.prepare(`PRAGMA user_version`).get()?.user_version ?? 0);
	if (t > G.length) throw new el(t);
	if (t !== G.length) {
		e.exec(`BEGIN IMMEDIATE`);
		try {
			let t = Number(e.prepare(`PRAGMA user_version`).get()?.user_version ?? 0);
			if (t > G.length) throw new el(t);
			for (let n = t; n < G.length; n++) e.exec(G[n]);
			e.exec(`PRAGMA user_version = ${G.length}`), e.exec(`COMMIT`);
		} catch (t) {
			try {
				e.exec(`ROLLBACK`);
			} catch {}
			throw t;
		}
	}
}
const K = e(`@workflow/world-local//sqlite`, 1, () => ({
	connections: /* @__PURE__ */ new Map(),
	sweeper: null,
	empty: void 0
}));
function nl(e) {
	try {
		let t = a$3.statSync(e);
		return `${t.dev}:${t.ino}`;
	} catch {
		return null;
	}
}
function rl(e) {
	e.closeTimer && clearTimeout(e.closeTimer), K.connections.delete(e.file);
	try {
		e.raw.close();
	} catch {}
}
function il(e) {
	let t = e instanceof Error ? e.message : String(e);
	return /database is locked|SQLITE_BUSY|database table is locked/i.test(t);
}
function al(e, t) {
	t >= 5e3 ? console.warn(`[world-local] Waited ${t}ms for the write lock of ${e}: another process held it.`) : t >= 250 && o$1(`[world-local] waited ${t}ms for the write lock`, { file: e });
}
function ol(e) {
	let t = Date.now() + 3e4, n = new Int32Array(new SharedArrayBuffer(4));
	for (let r = 0;; r++) try {
		return e();
	} catch (e) {
		if (!il(e) || Date.now() >= t) throw e;
		Atomics.wait(n, 0, 0, Math.min(50, 2 ** r));
	}
}
function sl(e, t = !0) {
	a$3.mkdirSync(n$1.dirname(e), { recursive: !0 });
	let n = !a$3.existsSync(e), r = dc(e), i = t ? ol : (e) => e();
	try {
		r.exec(`PRAGMA busy_timeout = ${t ? 3e4 : 0}`);
		let e = r.prepare(`PRAGMA auto_vacuum`).get();
		Number(e?.auto_vacuum) !== 2 && r.exec(`PRAGMA auto_vacuum = INCREMENTAL`), r.exec(`PRAGMA journal_size_limit = 67108864`), i(() => {
			let e = r.prepare(`PRAGMA journal_mode`).get();
			String(e?.journal_mode).toLowerCase() !== `wal` && r.exec(`PRAGMA journal_mode = WAL`);
		}), r.exec(`PRAGMA synchronous = NORMAL`), r.exec(`PRAGMA secure_delete = ON`), r.exec(`PRAGMA foreign_keys = ON`), i(() => tl(r)), t || r.exec(`PRAGMA busy_timeout = 30000`);
	} catch (e) {
		throw r.close(), e;
	}
	n && function(e) {
		let t = rc(e);
		if (t.length === 0) return;
		let n = n$1.resolve(e);
		console.info(`[world-local] Runs recorded by an earlier version of @workflow/world-local are no longer read (this version keeps its data in ${n$1.join(n, `world.db`)}), so the CLI and the web UI do not list them. Their files are still in ${t.map((e) => n$1.join(n, e)).join(`, `)}, and can be deleted.`);
	}(n$1.dirname(e));
	let a = {
		file: e,
		raw: r,
		identity: nl(e),
		lastUsed: Date.now(),
		depth: 0
	};
	return K.connections.set(e, a), eu() === `keep` && (K.sweeper || (K.sweeper = setInterval(() => {
		let e = Date.now();
		for (let t of [...K.connections.values()]) t.depth === 0 && e - t.lastUsed > 5e3 && rl(t);
		K.connections.size === 0 && K.sweeper && (clearInterval(K.sweeper), K.sweeper = null);
	}, 1e3), K.sweeper.unref?.())), a;
}
function cl(e, t = !0) {
	let n = K.connections.get(e);
	if (n) {
		if (n.depth > 0 || n.identity !== null && nl(e) === n.identity) return n.lastUsed = Date.now(), n;
		rl(n);
	}
	return sl(e, t);
}
function ll(e) {
	return new Promise((t) => {
		e < 32 ? setImmediate(t) : setTimeout(t, 1 + Math.random());
	});
}
var ul = class {
	file;
	constructor(e) {
		this.file = n$1.resolve(e, `world.db`);
	}
	connection() {
		return cl(this.file);
	}
	readConnection() {
		return !K.connections.has(this.file) && !a$3.existsSync(this.file) ? function() {
			if (!K.empty) {
				let e = dc(`:memory:`);
				tl(e), K.empty = {
					file: `:memory:`,
					raw: e,
					identity: null,
					lastUsed: Date.now(),
					depth: 0
				};
			}
			return K.empty;
		}() : this.connection();
	}
	prepare(e) {
		return this.connection().raw.prepare(e);
	}
	get(e, ...t) {
		return this.released(() => this.readConnection().raw.prepare(e).get(...t));
	}
	all(e, ...t) {
		return this.released(() => this.readConnection().raw.prepare(e).all(...t));
	}
	run(e, ...t) {
		return this.released(() => Number(this.prepare(e).run(...t).changes));
	}
	exec(e) {
		this.released(() => this.connection().raw.exec(e));
	}
	released(e) {
		try {
			return e();
		} finally {
			this.afterOperation();
		}
	}
	transact(e) {
		let t = this.connection();
		if (t.depth > 0) return this.runInTransaction(t, e);
		let n = Date.now();
		return ol(() => t.raw.exec(`BEGIN IMMEDIATE`)), al(this.file, Date.now() - n), this.runInTransaction(t, e);
	}
	async transactAsync(e) {
		let t = Date.now();
		for (let n = 0;; n++) {
			let r, i;
			try {
				r = cl(this.file, !1);
			} catch (e) {
				if (!il(e) || Date.now() - t >= 3e4) throw e;
				await ll(n);
				continue;
			}
			if (r.depth > 0) return this.runInTransaction(r, e);
			r.raw.exec(`PRAGMA busy_timeout = 0`);
			try {
				r.raw.exec(`BEGIN IMMEDIATE`);
			} catch (e) {
				if (!il(e)) throw r.raw.exec(`PRAGMA busy_timeout = 30000`), this.afterOperation(), e;
				i = e;
			}
			if (r.raw.exec(`PRAGMA busy_timeout = 30000`), i === void 0) return al(this.file, Date.now() - t), this.runInTransaction(r, e);
			if (this.afterOperation(), Date.now() - t >= 3e4) throw i;
			await ll(n);
		}
	}
	runInTransaction(e, t) {
		let n = e.depth > 0, r = `sp_${e.depth}`, i;
		n && e.raw.exec(`SAVEPOINT ${r}`), e.depth++;
		try {
			if ((i = t()) instanceof Promise) throw Error(`world-local: a transaction body must be synchronous`);
		} catch (t) {
			e.depth--;
			try {
				e.raw.exec(n ? `ROLLBACK TO ${r}; RELEASE ${r}` : `ROLLBACK`);
			} catch {}
			throw n || this.afterOperation(), t;
		}
		e.depth--;
		try {
			e.raw.exec(n ? `RELEASE ${r}` : `COMMIT`);
		} catch (t) {
			if (!n) {
				try {
					e.raw.exec(`ROLLBACK`);
				} catch {}
				rl(e);
			}
			throw t;
		}
		if (e.lastUsed = Date.now(), n || this.afterOperation(), i instanceof tu) throw i.error;
		return i;
	}
	snapshot(e) {
		let t = this.readConnection();
		if (t.depth > 0) return e();
		ol(() => t.raw.exec(`BEGIN`)), t.depth++;
		try {
			return e();
		} finally {
			t.depth--;
			try {
				t.raw.exec(`COMMIT`);
			} catch {}
			t.lastUsed = Date.now(), this.afterOperation();
		}
	}
	afterOperation() {
		let e = eu();
		if (e === `keep`) return;
		if (e === `none`) {
			this.close();
			return;
		}
		let t = K.connections.get(this.file);
		t && (t.closeTimer && clearTimeout(t.closeTimer), t.closeTimer = setTimeout(() => {
			t.closeTimer = void 0, K.connections.get(this.file) === t && this.close();
		}, dl), t.closeTimer.unref?.());
	}
	checkpoint() {
		if (a$3.existsSync(this.file)) try {
			this.released(() => {
				let { raw: e } = this.connection();
				e.exec(`PRAGMA busy_timeout = 0`);
				try {
					e.exec(`PRAGMA wal_checkpoint(TRUNCATE)`);
				} finally {
					e.exec(`PRAGMA busy_timeout = 30000`);
				}
			});
		} catch {}
	}
	async reclaimFreePages() {
		a$3.existsSync(this.file) && (await this.transactAsync(() => {
			this.all(`PRAGMA incremental_vacuum`);
		}), this.checkpoint());
	}
	close() {
		let e = K.connections.get(this.file);
		e && e.depth === 0 && rl(e);
	}
};
const dl = 25;
function eu() {
	let e = process.env.WORKFLOW_LOCAL_SQLITE_KEEP_CONNECTIONS;
	return e === `0` ? `none` : e === `1` ? `keep` : e === `brief` || process.platform === `win32` ? `brief` : `keep`;
}
var tu = class {
	error;
	constructor(e) {
		this.error = e;
	}
};
function nu(e) {
	return new ul(e);
}
const ru = e(`@workflow/world-local//packageInfo`, 1, () => ({ cached: null }));
async function iu() {
	if (ru.cached) return ru.cached;
	let e = typeof import.meta.url == `string` && import.meta.url ? n$1.dirname(fileURLToPath(import.meta.url)) : null;
	if (e) try {
		let t = await readFile(n$1.join(e, `../package.json`), `utf-8`);
		return ru.cached = JSON.parse(t), ru.cached;
	} catch {}
	return ru.cached = {
		name: `@workflow/world-local`,
		version: `5.7.3`
	}, ru.cached;
}
const au = `version.txt`;
var ou = class extends Error {
	dataDir;
	code;
	constructor(e, t, n) {
		super(e), this.name = `DataDirAccessError`, this.dataDir = t, this.code = n;
	}
}, su = class extends Error {
	oldVersion;
	newVersion;
	suggestedVersion;
	constructor(e, t, n, r) {
		super(e), this.name = `DataDirVersionError`, this.oldVersion = t, this.newVersion = n, this.suggestedVersion = r;
	}
};
function cu(e) {
	let t = e.match(/^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/);
	if (!t) throw Error(`Invalid version string: "${e}"`);
	return {
		major: parseInt(t[1], 10),
		minor: parseInt(t[2], 10),
		patch: parseInt(t[3], 10),
		prerelease: t[4],
		raw: e
	};
}
function q(e) {
	let t = `${e.major}.${e.minor}.${e.patch}`;
	return e.prerelease ? `${t}-${e.prerelease}` : t;
}
function lu(e) {
	let t = e.trim(), n = t.lastIndexOf(`@`);
	if (n <= 0) throw Error(`Invalid version file content: "${e}"`);
	return {
		packageName: t.substring(0, n),
		version: cu(t.substring(n + 1))
	};
}
function uu(e, t) {
	console.warn(`[world-local] Upgrading from version ${q(e)} to ${q(t)}`);
}
async function du(e) {
	let t = n$1.resolve(e);
	try {
		await mkdir(t, { recursive: !0 });
	} catch (e) {
		let n = e;
		if (n.code !== `EEXIST`) throw new ou(`Failed to create data directory "${t}": ${n.message}`, t, n.code);
	}
	try {
		await access(t, constants$2.R_OK);
	} catch (e) {
		let n = e;
		throw new ou(`Data directory "${t}" is not readable: ${n.message}`, t, n.code);
	}
	let n = n$1.join(t, `.workflow-write-test-${process.pid}-${randomBytes(6).toString(`hex`)}`);
	try {
		await writeFile(n, ``), await unlink(n).catch((e) => {
			if (e.code !== `ENOENT`) throw e;
		});
	} catch (e) {
		let n = e;
		throw new ou(`Data directory "${t}" is not writable: ${n.message}`, t, n.code);
	}
	await writeFile(
		/* turbopackIgnore: true */
		n$1.join(
			/* turbopackIgnore: true */
			t,
			`.gitignore`
		),
		`*
`,
		{ flag: `wx` }
	).catch(() => {});
}
async function ed(e) {
	let t = n$1.join(n$1.resolve(e), au);
	try {
		return lu(await readFile(t, `utf-8`));
	} catch (e) {
		if (e.code === `ENOENT`) return null;
		throw e;
	}
}
async function td(e, t) {
	let n = n$1.join(n$1.resolve(e), au), r = function(e, t) {
		return `${e}@${q(t)}`;
	}((await iu()).name, t);
	await writeFile(n, r);
}
function rd(e, t) {
	return t || q(e);
}
async function id(e) {
	await du(e);
	let t = rc(e);
	t.length > 0 && o$1(`[world-local] ${n$1.resolve(e)} holds run data of an earlier release (${t.join(`, `)}); it is left in place and not read`);
	let n = await iu(), r = cu(n.version), i = await ed(e);
	if (i === null) {
		await td(e, r);
		return;
	}
	let { version: a } = i;
	if (q(a) !== q(r)) try {
		uu(a, r), await td(e, r);
	} catch (e) {
		let t = rd(a, e instanceof su ? e.suggestedVersion : void 0);
		throw console.error(`[world-local] Failed to upgrade data directory from version ${q(a)} to ${q(r)}:`, e instanceof Error ? e.message : e), console.error(`[world-local] Data is not compatible with the current version. Please downgrade to ${n.name}@${t}`), e;
	}
}
const ad = e(`@workflow/world-local//telemetry`, 1, () => ({
	apiPromise: null,
	tracerPromise: null
}));
async function od() {
	return ad.apiPromise ||= import("./_.mjs").then((n) => n.dist_exports).catch(() => null), ad.apiPromise;
}
async function sd() {
	return ad.tracerPromise ||= od().then((e) => e ? e.trace.getTracer(`workflow`) : null), ad.tracerPromise;
}
async function cd(e, ...t) {
	let [n, r] = await Promise.all([sd(), od()]), { fn: i, opts: a } = typeof t[0] == `function` ? {
		fn: t[0],
		opts: {}
	} : {
		fn: t[1],
		opts: t[0]
	};
	if (!i) throw Error(`Function to trace must be provided`);
	return !n || !r ? await i() : n.startActiveSpan(e, a, async (e) => {
		try {
			let t = await i(e);
			return e.setStatus({ code: r.SpanStatusCode.OK }), t;
		} catch (t) {
			throw e.setStatus({
				code: r.SpanStatusCode.ERROR,
				message: t.message
			}), t;
		} finally {
			e.end();
		}
	});
}
async function ld(e) {
	let t = await od();
	if (t) return t.SpanKind[e];
}
function ud(...e) {
	return (t) => Object.fromEntries(e.map((e) => [e, t]));
}
const dd = ud(`peer.service`), ef = ud(`rpc.system`), tf = ud(`rpc.service`), nf = ud(`rpc.method`), rf = ud(`workflow.run.id`), af = ud(`step.id`), of = {
	peerService: `world-local`,
	rpcSystem: `local`,
	rpcService: `world-local`
}, sf = {
	"world.runs.get": 0,
	"world.runs.experimentalSetAttributes": 0,
	"world.steps.get": 0,
	"world.events.create": 0,
	"world.events.get": 0
}, cf = /* @__PURE__ */ new Set([
	`world.steps.list`,
	`world.events.list`,
	`world.hooks.list`
]);
function lf(e) {
	if (e.length >= 2 && typeof e[1] == `object` && e[1] !== null) {
		let t = e[1];
		if (typeof t.eventType == `string`) return t.eventType;
	}
}
function uf(e, t) {
	return typeof e[t] == `string` ? e[t] : void 0;
}
function df(e) {
	if (typeof e == `object` && e) {
		if (typeof e.runId == `string`) return e.runId;
		for (let t of [
			`run`,
			`step`,
			`hook`,
			`wait`
		]) {
			let n = e[t];
			if (typeof n == `object` && n) {
				let e = n.runId;
				if (typeof e == `string`) return e;
			}
		}
	}
}
function ep(e, t, n) {
	let r = `${e}.${t}`, i = {}, a = sf[r], o = a === void 0 ? cf.has(r) ? function(e) {
		if (typeof e != `object` || !e) return;
		let t = e.runId;
		return typeof t == `string` ? t : void 0;
	}(n[0]) : void 0 : uf(n, a);
	if (o && Object.assign(i, rf(o)), r === `world.steps.get`) {
		let e = uf(n, 1);
		e && Object.assign(i, af(e));
	}
	return i;
}
function J(e, t) {
	let n = {};
	for (let r of Object.keys(t)) if (typeof t[r] != `function`) n[r] = t[r];
	else {
		let i = t[r], a = String(r);
		n[r] = async (...t) => {
			let n = `${e}.${a}`;
			if (e === `world.events` && a === `create`) {
				let r = lf(t);
				r && (n = `${e}.${a} ${r}`);
			}
			return cd(n, { kind: await ld(`INTERNAL`) }, async (r) => {
				r?.setAttributes({
					...dd(of.peerService),
					...ef(of.rpcSystem),
					...tf(of.rpcService),
					...nf(n),
					...ep(e, a, t)
				});
				let o = await i(...t), s = df(o);
				return s && r?.setAttributes(rf(s)), o;
			});
		};
	}
	return n;
}
const tp = e(`@workflow/world-local//realmBoot`, 1, () => ({ bootedAt: Date.now() }));
async function np(e, t) {
	let n = await ap(e.steps, t);
	if (n.size === 0) return;
	let r = await e.runs.get(t, { resolveData: `none` });
	if (!eo(r.status)) {
		for (let [i, a] of await op(e.events, t)) if (n.has(i) && ip(a)) try {
			await e.events.create(t, {
				eventType: `step_retrying`,
				specVersion: Math.min(r.specVersion ?? 8, 11),
				correlationId: i,
				eventData: {
					...a.stepName !== void 0 && { stepName: a.stepName },
					error: cp()
				}
			});
		} catch (e) {
			if (!j$1.is(e)) throw e;
		}
	}
}
function rp(e, t = 8) {
	let n = function(e) {
		let t = 0, n = [];
		return async (r) => {
			t < e ? t++ : await new Promise((e) => n.push(e));
			try {
				return await r();
			} finally {
				let e = n.shift();
				e ? e() : t--;
			}
		};
	}(t), r = /* @__PURE__ */ new Map(), i = async (t) => {
		try {
			await np(e, t);
		} catch (e) {
			console.warn(`[world-local] Failed to release orphaned steps of run ${t}: ${e}`);
		}
	};
	return {
		prefetch(e) {
			for (let t of e) r.has(t) || r.set(t, n(() => i(t)));
		},
		async settle(e) {
			let t = r.get(e);
			r.delete(e), await (t ?? i(e));
		}
	};
}
function ip(e) {
	return e.owner !== void 0 && !e.retried && !e.finished && e.startedAt !== void 0 && e.startedAt < tp.bootedAt;
}
async function ap(e, t) {
	let n = /* @__PURE__ */ new Set(), r;
	do {
		let i = await e.list({
			runId: t,
			resolveData: `none`,
			pagination: {
				cursor: r,
				limit: 1e3
			}
		});
		for (let e of i.data) e.status === `running` && n.add(e.stepId);
		r = i.hasMore ? i.cursor ?? void 0 : void 0;
	} while (r);
	return n;
}
async function op(e, t) {
	let n = /* @__PURE__ */ new Map(), r;
	do {
		let i = await e.list({
			runId: t,
			resolveData: `none`,
			pagination: {
				sortOrder: `asc`,
				cursor: r
			}
		});
		for (let e of i.data) if (e.correlationId && rr$1(e.eventType)) {
			let t = n.get(e.correlationId);
			t || (t = {
				retried: !1,
				finished: !1
			}, n.set(e.correlationId, t)), sp(t, e);
		}
		r = i.hasMore ? i.cursor ?? void 0 : void 0;
	} while (r);
	return n;
}
function sp(e, t) {
	let n = `eventData` in t ? t.eventData : void 0;
	switch (typeof n?.stepName == `string` && (e.stepName ??= n.stepName), t.eventType) {
		case `step_started`:
			e.owner = typeof n?.ownerMessageId == `string` ? n.ownerMessageId : void 0, e.startedAt = new Date(t.createdAt).getTime();
			break;
		case `step_retrying`:
			e.retried = !0;
			break;
		case `step_completed`:
		case `step_failed`: e.finished = !0;
	}
}
function cp() {
	let e = JSON.stringify([
		[`Error`, 1],
		{
			name: 2,
			message: 3
		},
		`Error`,
		`The process running this step exited before it finished.`
	]);
	return new TextEncoder().encode(`devl${e}`);
}
var lp = (/* @__PURE__ */ c$2(((e, t, n) => {
	var r = n && n.__importDefault || function(e) {
		return e && e.__esModule ? e : { default: e };
	};
	Object.defineProperty(e, "__esModule", { value: !0 }), e.RateLimit = e.Sema = void 0;
	let i = r((/* @__PURE__ */ to())(`events`));
	function a(e) {
		return function(e) {
			return e >>>= 0, --e, e |= e >> 1, e |= e >> 2, e |= e >> 4, e |= e >> 8, (e |= e >> 16) + 1;
		}(Math.min(Math.max(16, e), 0x40000000));
	}
	var o = class {
		constructor(e) {
			this._capacity = a(e), this._length = 0, this._front = 0, this.arr = [];
		}
		push(e) {
			let t = this._length;
			this.checkCapacity(t + 1);
			let n = this._front + t & this._capacity - 1;
			return this.arr[n] = e, this._length = t + 1, t + 1;
		}
		pop() {
			let e = this._length;
			if (e === 0) return;
			let t = this._front + e - 1 & this._capacity - 1, n = this.arr[t];
			return this.arr[t] = void 0, this._length = e - 1, n;
		}
		shift() {
			let e = this._length;
			if (e === 0) return;
			let t = this._front, n = this.arr[t];
			return this.arr[t] = void 0, this._front = t + 1 & this._capacity - 1, this._length = e - 1, n;
		}
		get length() {
			return this._length;
		}
		checkCapacity(e) {
			this._capacity < e && this.resizeTo(a(this._capacity * 1.5 + 16));
		}
		resizeTo(e) {
			let t = this._capacity;
			this._capacity = e;
			let n = this._front, r = this._length;
			if (n + r > t) {
				let e = n + r & t - 1;
				{
					let n = this.arr, r = this.arr;
					for (let i = 0; i < e; ++i) r[i + t] = n[i + 0], n[i + 0] = void 0;
				}
			}
		}
	}, s = class extends i.default {};
	function c(e) {
		return typeof e == `function`;
	}
	function l() {
		return `1`;
	}
	var u = class {
		constructor(e, { initFn: t = l, pauseFn: n, resumeFn: r, capacity: i = 10 } = {}) {
			if (c(n) !== c(r)) throw Error(`pauseFn and resumeFn must be both set for pausing`);
			this.nrTokens = e, this.free = new o(e), this.waiting = new o(i), this.releaseEmitter = new s(), this.noTokens = t === l, this.pauseFn = n, this.resumeFn = r, this.paused = !1, this.releaseEmitter.on(`release`, (e) => {
				let t = this.waiting.shift();
				t ? t.resolve(e) : (this.resumeFn && this.paused && (this.paused = !1, this.resumeFn()), this.free.push(e));
			});
			for (let n = 0; n < e; n++) this.free.push(t());
		}
		tryAcquire() {
			return this.free.pop();
		}
		async acquire() {
			let e = this.tryAcquire();
			return e === void 0 ? new Promise((e, t) => {
				this.pauseFn && !this.paused && (this.paused = !0, this.pauseFn()), this.waiting.push({
					resolve: e,
					reject: t
				});
			}) : e;
		}
		release(e) {
			this.releaseEmitter.emit(`release`, this.noTokens ? `1` : e);
		}
		drain() {
			let e = Array(this.nrTokens);
			for (let t = 0; t < this.nrTokens; t++) e[t] = this.acquire();
			return Promise.all(e);
		}
		nrWaiting() {
			return this.waiting.length;
		}
	};
	e.Sema = u, e.RateLimit = function(e, { timeUnit: t = 1e3, uniformDistribution: n = !1 } = {}) {
		let r = new u(n ? 1 : e), i = n ? t / e : t;
		return async function() {
			await r.acquire(), setTimeout(() => r.release(), i);
		};
	};
})))(), up = t(), dp = class {
	contentType = `application/json`;
	serialize(e) {
		return Buffer.from(JSON.stringify(e, ec));
	}
	async deserialize(e) {
		let t = [], n = e.getReader();
		for (;;) {
			let { done: e, value: r } = await n.read();
			if (e) break;
			r && t.push(r);
		}
		let r = Buffer.concat(t).toString();
		return JSON.parse(r, tc);
	}
};
const em = parseInt(process.env.WORKFLOW_LOCAL_QUEUE_MAX_VISIBILITY ?? `0`, 10) || 1 / 0;
function tm(e) {
	return e <= 32 ? 5e3 : Math.min(6e4, 5e3 * 2 ** (e - 32));
}
const nm = parseInt(process.env.WORKFLOW_LOCAL_QUEUE_CONCURRENCY ?? `0`, 10) || 1e3;
function or(e, t) {
	let n = process.env[e];
	if (n === void 0 || n === ``) return t;
	let r = Number.parseInt(n, 10);
	return Number.isFinite(r) && r >= 0 ? r : t;
}
const im = `Cannot perform ArrayBuffer.prototype.slice on a detached ArrayBuffer`;
function am(e) {
	let t = e, n = /* @__PURE__ */ new Set();
	for (; t && typeof t == `object` && !n.has(t);) {
		if (n.add(t), `message` in t && typeof t.message == `string` && t.message.includes(im)) return !0;
		t = `cause` in t ? t.cause : void 0;
	}
	return !1;
}
const om = `x-workflow-local-invocation-started-at`;
function sm(e) {
	try {
		let t = JSON.parse(e);
		return typeof t == `object` && !!t && !(`timeoutSeconds` in t) && !(`result` in t);
	} catch {
		return !1;
	}
}
function cm(e) {
	try {
		return Number(JSON.parse(e).timeoutSeconds) === 0;
	} catch {
		return !1;
	}
}
const lm = {
	current: async () => a$4(),
	reload: async () => a$4(),
	restore: async () => {},
	written: async () => {}
};
function um(e, t) {
	if (e === 401) return { hint: `A 401 without the Workflow runtime’s refusal marker, so not a queue auth refusal (perhaps a proxy or auth layer in front of the app). Retrying.` };
	if (t.direct) return;
	let n = !t.routed && t.prefix !== J$2(`workflow`), r = `A queue consumer of its own registers one with world.registerRoute(prefix, path) or world.registerHandler(prefix, handler).`;
	if (e === 404) return { hint: `The Workflow runtime does not answer deliveries with 404, so the server at this URL has no route to it. If the port is not your app’s (another server in the process can listen first), set the PORT environment variable to the app’s port: PORT fixes both queue deliveries and webhook URLs. WORKFLOW_LOCAL_BASE_URL (the app’s base URL) fixes only queue deliveries.${n ? ` If "${t.prefix}" belongs to a queue consumer of its own, no route or handler is registered for it, so its messages go to the Workflow SDK's flow route (/.well-known/workflow/v1/flow). ${r}` : ``}` };
	if (e === 400 && n) return { hint: `No route or handler is registered for queue prefix "${t.prefix}", so its messages go to the Workflow SDK's flow route (/.well-known/workflow/v1/flow). ${r}` };
}
function dm(e) {
	try {
		let t = new URL(e);
		return !t.username && !t.password ? e : (t.username = ``, t.password = ``, t.toString());
	} catch {
		return e.replace(/\/\/[^/?#]*@/, `//`);
	}
}
function eh(e, t = {}) {
	let n = t.queueAuthKey ?? lm, r = async (e) => {
		if (!t.runSpecVersion || Y$2(e) !== void 0) return e;
		let n = iu$1(e);
		if (n === void 0) return e;
		let r = await t.runSpecVersion(n);
		return r !== void 0 && r >= 9 ? {
			...e,
			runSpecVersion: r
		} : e;
	}, a = {
		bodyTimeout: or(`WORKFLOW_LOCAL_BODY_TIMEOUT_MS`, 0),
		connections: 1e3,
		headersTimeout: or(`WORKFLOW_LOCAL_HEADERS_TIMEOUT_MS`, 0),
		keepAliveTimeout: 3e4
	}, o = rd$1() ? s$1({
		maxSockets: a.connections,
		keepAliveMs: a.keepAliveTimeout
	}) : void 0, s = o ? void 0 : new up.Agent(a), u = new dp(), d = ne$1(), f = new lp.Sema(nm), T = function() {
		let e = /* @__PURE__ */ new Map(), t = (n) => {
			let r = !1;
			return {
				release() {
					if (r) return;
					r = !0;
					let i = e.get(n)?.shift();
					i ? i.grant(t(n)) : e.delete(n);
				},
				takeWaiting() {
					let t = e.get(n);
					if (r || !t) return { count: 0 };
					let i = 0, a, o = [];
					for (let e of t) e.coalescible ? (i++, a ??= e.resume, e.grant(void 0)) : o.push(e);
					return e.set(n, o), {
						count: i,
						...a && { resume: a }
					};
				}
			};
		};
		return {
			acquire(n, r = {}) {
				let i = e.get(n);
				return i ? new Promise((e) => {
					let t = {
						coalescible: r.coalescible === !0,
						...r.resume && { resume: r.resume },
						grant: e
					};
					i.push(t);
				}) : (e.set(n, []), Promise.resolve(t(n)));
			},
			size() {
				return e.size;
			}
		};
	}(), h = function() {
		let e = /* @__PURE__ */ new Map();
		return {
			async acquire(t) {
				let n = e.get(t) ?? Promise.resolve(), r, i = new Promise((e) => {
					r = e;
				}), a = n.then(() => i);
				e.set(t, a), await n;
				let o = !1;
				return () => {
					o || (o = !0, r(), e.get(t) === a && e.delete(t));
				};
			},
			size() {
				return e.size;
			}
		};
	}(), g = p$2(), te = new AbortController(), v = te.signal, b = /* @__PURE__ */ new Set(), x, S = (t) => {
		if (e.dataDir) try {
			return nu(e.dataDir).get(`SELECT seq FROM runs WHERE run_id = ?`, t)?.seq;
		} catch {}
	}, ne = /* @__PURE__ */ new Map(), re = /* @__PURE__ */ new Map(), ie = /* @__PURE__ */ new Map(), ae = (e, t) => {
		let n = ie.get(t);
		return n ? x$2(e, n) : b$1(e, { type: `flow` });
	}, oe = (e, t) => {
		let { hookResumeTiming: n, wakeEventId: r, ...i } = e;
		return u.serialize(t ? {
			...i,
			hookResumeTiming: t.hookResumeTiming,
			...t.traceCarrier !== void 0 && { traceCarrier: t.traceCarrier },
			...t.wakeEventId !== void 0 && { wakeEventId: t.wakeEventId }
		} : i);
	}, se = async (t, i, c) => {
		let p = [], h = await r(i);
		if (c?.idempotencyKey) {
			let e = ne.get(c.idempotencyKey);
			if (e) return { messageId: e };
		}
		let ee = u.serialize(h), { prefix: _ } = el$1(t), te = Object.fromEntries(Object.entries(c?.headers ?? {}).filter(([e]) => {
			let t = e.toLowerCase();
			return t !== `x-workflow-auth` && t !== `x-workflow-local-invocation-started-at`;
		})), x = tl$1.parse(`msg_${d()}`), se = (/* @__PURE__ */ new Date()).toISOString(), C = h.runId ?? void 0, w = h.stepId ?? void 0, m = (() => {
			let e = ou$1(h);
			return e === void 0 ? void 0 : `${_}${e}`;
		})(), ce = au$1(h), E = h, le = m !== void 0 && !(`runInput` in E || `hookInput` in E || Array.isArray(E.completeWaits) && E.completeWaits.length > 0 || E.recovery === !0 || E.invoke), ue = m !== void 0 && E.invoke !== !0;
		if (c?.idempotencyKey) {
			let e = c.idempotencyKey;
			ne.set(e, x), p.push(() => {
				ne.delete(e);
			});
		}
		let D = () => {};
		if (!(c?.delaySeconds && c.delaySeconds > 0)) {
			let e = () => {}, t = {
				done: new Promise((t) => {
					e = t;
				}),
				runId: C,
				seqAtSend: C === void 0 ? void 0 : S(C)
			};
			b.add(t), D = () => {
				b.delete(t), e();
			};
		}
		return (async () => {
			if (c?.delaySeconds && c.delaySeconds > 0) {
				let e = a$5(c.delaySeconds * 1e3);
				await setTimeout$1(e, void 0, { signal: v });
			}
			let r = async () => {
				let e;
				return m && !(e = await T.acquire(m, {
					coalescible: le,
					resume: function(e) {
						if (e.hookResumeTiming !== void 0) return {
							hookResumeTiming: e.hookResumeTiming,
							...e.traceCarrier !== void 0 && { traceCarrier: e.traceCarrier },
							...e.wakeEventId !== void 0 && { wakeEventId: e.wakeEventId }
						};
					}(E)
				})) ? `coalesced` : (f.tryAcquire() || (o$1(`[world-local]: concurrency limit (${nm}) reached, waiting for queue to free up`), await f.acquire()), {
					release: () => {
						f.release(), e?.release();
					},
					...e && { lease: e }
				});
			}, i = 0, l = 0, u = 0, d = 0, p = 0, U = 0, b = 0, S = ee, ne = 0, O, k, de = () => {
				O?.(), O = void 0, k = void 0;
			};
			try {
				for (let c = 0; c - l - U < 256; c++) {
					if (!O) {
						let e = await r();
						if (e === `coalesced`) return;
						O = e.release, k = e.lease, b = 0, ne = Date.now();
					}
					if (v.aborted) return;
					let f = await n.current(), T = {
						...te,
						"content-type": `application/json`,
						...f !== void 0 && { "x-workflow-auth": f },
						"x-vqs-queue-name": t,
						"x-vqs-message-id": x,
						"x-vqs-message-attempt": String(i + 1 - l - U),
						"x-vqs-message-delivery-count": String(i + 1),
						"x-vqs-message-created-at": se,
						...m && { "x-workflow-local-invocation-started-at": String(ne) }
					}, ee = re.get(_), E, le, A;
					try {
						ee ? (A = ae(cs(e), _), E = await ee(new Request(A, {
							method: `POST`,
							headers: T,
							body: S
						}))) : (A = ae(await ls(e), _), E = o ? await h$1(A, {
							method: `POST`,
							headers: new Headers(T),
							body: S,
							agents: o,
							signal: v,
							headersTimeoutMs: a.headersTimeout,
							bodyTimeoutMs: a.bodyTimeout
						}) : await fetch(A, {
							method: `POST`,
							duplex: `half`,
							dispatcher: s,
							headers: T,
							body: S,
							signal: v
						})), D(), i++, le = await E.text();
					} catch (e) {
						D(), de();
						let n = e?.name;
						if (v.aborted || n === `AbortError` || n === `ResponseAborted`) return;
						if (am(e)) throw e;
						console.error(`[world-local] Queue delivery failed at the transport (loop ${c + 1}), retrying`, {
							queueName: t,
							messageId: x,
							...C && { runId: C },
							...w && { stepId: w },
							...A && { url: dm(A) },
							error: A ? String(e).split(A).join(dm(A)) : String(e)
						}), await setTimeout$1(5e3, void 0, { signal: v });
						continue;
					}
					if (E.ok && k && ue && b < 32 && sm(le)) {
						let e = k.takeWaiting();
						if (e.count > 0) {
							U++, b++, S = oe(h, e.resume);
							continue;
						}
					}
					if (E.ok && ce && l < 1e4 && cm(le)) {
						if (l++, k) {
							if (ne = Date.now(), b = 0, ue) {
								let e = k.takeWaiting();
								e.resume && (S = oe(h, e.resume));
							}
						} else de();
					} else {
						if (de(), E.ok) {
							try {
								let e = Number(JSON.parse(le).timeoutSeconds);
								if (Number.isFinite(e) && e >= 0) {
									if (e > 0) {
										let t = a$5(e * 1e3);
										await setTimeout$1(t, void 0, { signal: v });
									} else ce && l < 1e4 && l++;
									continue;
								}
							} catch {}
							return;
						}
						if (f$2(E)) {
							i--;
							let e = await n.reload();
							if (e !== void 0 && e !== f && p < 16) {
								p++, o$1(`[world-local]: delivery refused as unauthenticated; the queue auth key changed, retrying with it`);
								continue;
							}
							if (++d < 5) {
								o$1(`[world-local]: delivery refused as unauthenticated (${d}/5), retrying`), await setTimeout$1(tm(d), void 0, { signal: v });
								continue;
							}
							g((e) => {
								console.error(`[world-local] Queue delivery refused by the app as unauthenticated 5 times; giving up the message`, {
									queueName: t,
									messageId: x,
									...C && { runId: C },
									...w && { stepId: w },
									refusedSinceLastLog: e,
									hint: `A queue delivery is accepted only with the app's key, from the file queue-auth-key in the app's data directory. Run the sender on the same data directory as the app (WORKFLOW_LOCAL_DATA_DIR) and on the same release. On a trusted network, set WORKFLOW_QUEUE_AUTH=off on the app to accept other senders (refused while dynamic workflows are enabled).`
								});
							});
							return;
						}
						console.error(`[world-local] Queue message failed (attempt ${i}, HTTP ${E.status})`, {
							queueName: t,
							messageId: x,
							...C && { runId: C },
							...w && { stepId: w },
							...A && { url: dm(A) },
							handlerError: le,
							...um(E.status, {
								direct: ee !== void 0,
								prefix: _,
								routed: ie.has(_)
							}) ?? {}
						}), u++, await setTimeout$1(tm(u), void 0, { signal: v });
					}
				}
				console.error(`[world-local] Queue message exhausted safety limit (256 attempts)`, {
					queueName: t,
					messageId: x,
					...C && { runId: C },
					...w && { stepId: w }
				});
			} finally {
				D(), de();
			}
		})().catch((e) => {
			e?.name !== `AbortError` && e?.name !== `ResponseAborted` && (am(e) ? console.error(`[local world] Queue operation failed: detected "${im}". This usually means a Next.js proxy/middleware consumed Workflow's internal request before the executor could read it. Exclude \`/.well-known/workflow/*\` from your matcher. See https://workflow-sdk.dev/docs/getting-started/next#configure-proxy-handler`, {
				queueName: t,
				messageId: x,
				...C && { runId: C },
				...w && { stepId: w },
				originalError: e
			}) : console.error(`[local world] Queue operation failed:`, e));
		}).finally(() => {
			for (let e of p) e();
		}), { messageId: x };
	}, C = object({
		"x-vqs-queue-name": sc$1,
		"x-vqs-message-id": tl$1,
		"x-vqs-message-attempt": number(),
		"x-vqs-message-delivery-count": number().int().positive().optional(),
		"x-vqs-message-created-at": datetime().optional(),
		[om]: number().int().positive().optional()
	});
	return {
		queueAuthMode: `loopback`,
		queue: se,
		createQueueHandler: (e, t) => async (n) => {
			let i = C.safeParse(Object.fromEntries(n.headers));
			if (!i.success || !n.body) return Response.json({ error: n.body ? `Missing required headers` : `Missing request body` }, { status: 400 });
			let a = i.data[`x-vqs-queue-name`], o = i.data[`x-vqs-message-id`], s = i.data[`x-vqs-message-attempt`], c = i.data[`x-vqs-message-delivery-count`], l = i.data[`x-vqs-message-created-at`];
			if (!a.startsWith(e)) return Response.json({
				error: `Unhandled queue`,
				detail: `This route handles queue prefix "${e}", not "${a}".`
			}, { status: 400 });
			let u = await r(await new dp().deserialize(n.body)), d = i.data[om], f = ou$1(u), p = f === void 0 ? void 0 : await h.acquire(`${e}${f}`);
			try {
				let e = await t(u, {
					attempt: s,
					deliveryCount: c ?? s,
					...l ? { createdAt: new Date(l) } : {},
					...d !== void 0 && { invocationStartedAt: d },
					queueName: a,
					messageId: o
				});
				if (typeof u == `object` && u && `invoke` in u && u.invoke === !0) return Response.json({ result: e });
				let n = null;
				return typeof e == `object` && e && `timeoutSeconds` in e && typeof e.timeoutSeconds == `number` && (n = Math.min(e.timeoutSeconds, em)), n == null ? Response.json({ ok: !0 }) : Response.json({ timeoutSeconds: n });
			} catch (e) {
				return Response.json(String(e), { status: 500 });
			} finally {
				p?.();
			}
		},
		getDeploymentId: async () => `dpl_local@${(await iu()).version}`,
		registerHandler(e, t) {
			re.set(e, t);
		},
		registerRoute(e, t) {
			ie.set(oc$1.parse(e), uc$1(t));
		},
		close() {
			return x ??= (async () => {
				let e = Date.now(), t = () => [...b].filter((t) => {
					let n = Date.now() - e;
					if (t.seqAtSend === void 0 || t.runId === void 0) return n < 1e3;
					if (n >= 1e4) return !1;
					let r = S(t.runId);
					return r === void 0 || r <= t.seqAtSend;
				});
				for (let e = t(); e.length > 0; e = t()) {
					let t;
					await Promise.race([Promise.allSettled(e.map((e) => e.done)), new Promise((e) => {
						t = globalThis.setTimeout(e, 50), t.unref?.();
					})]), globalThis.clearTimeout(t);
				}
				te.abort(), o && c$1(o), await s?.close?.();
			})();
		}
	};
}
const th = `queue-auth-key`;
async function nh(e) {
	try {
		let t = (await readFile(n$1.join(e, th), `utf8`)).trim();
		return i$1(t) ? t : void 0;
	} catch {}
}
async function rh(e, t) {
	await du(e);
	let n = n$1.join(e, `.${th}.${process.pid}.${randomBytes(6).toString(`hex`)}.tmp`);
	try {
		await writeFile(n, `${t}
`, {
			mode: 384,
			flag: `wx`
		}), await chmod(n, 384), await rename(n, n$1.join(e, th));
	} catch (e) {
		throw await rm(n, { force: !0 }).catch(() => {}), e;
	}
}
function ih(e, t, n) {
	e.loggedWriteFailure || (e.loggedWriteFailure = !0, console.error(`[world-local] Could not write the queue auth key to ${n$1.join(t, th)}; this app's own deliveries still authenticate, but the CLI, the web UI and other processes of the app cannot until it can be written.`, { error: String(n) }));
}
function ah(e, t) {
	let n = Math.max(0, e - t);
	if (!(n > 0x7fffffff)) return Math.ceil(n / 1e3);
}
const oh = {
	run_created: [`$.eventData.input`, `$.eventData.startHook.metadata`],
	run_started: [`$.eventData.input`, `$.eventData.startHook.metadata`],
	run_completed: [`$.eventData.output`],
	run_failed: [`$.eventData.error`],
	step_created: [`$.eventData.input`],
	step_started: [`$.eventData.input`],
	step_completed: [`$.eventData.result`],
	step_failed: [`$.eventData.error`],
	step_retrying: [`$.eventData.error`],
	hook_created: [`$.eventData.metadata`],
	hook_received: [`$.eventData.payload`]
};
Object.keys(oh);
const sh = `(CASE event_type ${Object.entries(oh).map(([e, t]) => `WHEN '${e}' THEN ${t.map((e) => `(${function(e) {
	let t = `CAST(json_extract(doc, '${e}.data') AS BLOB)`;
	return `CASE WHEN json_extract(doc, '${e}.__type') = 'Uint8Array'
    THEN length(${t}) / 4 * 3 - (CASE WHEN substr(${t}, -2) = X'3D3D' THEN 2 WHEN substr(${t}, -1) = X'3D' THEN 1 ELSE 0 END)
    ELSE coalesce(length(CAST(doc -> '${e}' AS BLOB)), 0) END`;
}(e)})`).join(` + `)}`).join(` `)} ELSE 0 END)`;
function ch(e, t) {
	return Number(e.get(`
  SELECT COALESCE(SUM(length(data)), 0) AS bytes
  FROM stream_chunks
  WHERE run_id = ?
`, t)?.bytes ?? 0);
}
const lh = `run_usage_purged`, uh = `
  CREATE TABLE IF NOT EXISTS ${lh} (
    run_id TEXT PRIMARY KEY,
    -- The last log position the sizes below cover.
    seq INTEGER NOT NULL,
    run_bytes INTEGER NOT NULL,
    step_bytes INTEGER NOT NULL,
    hook_bytes INTEGER NOT NULL,
    stream_bytes INTEGER NOT NULL
  )
`;
var dh = class {
	byEntity = {
		run: 0,
		step: 0,
		hook: 0,
		stream: 0
	};
	add(e, t) {
		let n = ap$1(e);
		n && (this.byEntity[n] += Number(t) || 0);
	}
};
function eg(e) {
	return e.get(`SELECT 1 AS one FROM sqlite_master WHERE type = 'table' AND name = ?`, lh) !== void 0;
}
function tg(e, t, n) {
	e.run(uh), e.run(`INSERT INTO ${lh}
       (run_id, seq, run_bytes, step_bytes, hook_bytes, stream_bytes)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (run_id) DO UPDATE SET
       seq = excluded.seq,
       run_bytes = excluded.run_bytes,
       step_bytes = excluded.step_bytes,
       hook_bytes = excluded.hook_bytes,
       stream_bytes = excluded.stream_bytes`, t, n.seq, n.byEntity.run, n.byEntity.step, n.byEntity.hook, n.byEntity.stream);
}
function ng(e, t) {
	if (!eg(e)) return null;
	let n = e.get(`SELECT seq, run_bytes, step_bytes, hook_bytes, stream_bytes
     FROM ${lh} WHERE run_id = ?`, t);
	return n ? {
		seq: Number(n.seq),
		byEntity: {
			run: Number(n.run_bytes),
			step: Number(n.step_bytes),
			hook: Number(n.hook_bytes),
			stream: Number(n.stream_bytes)
		}
	} : null;
}
function rg(e, t) {
	eg(e) && (t ? e.run(`DELETE FROM ${lh} WHERE run_id IN (${t.runIdsSql})`, ...t.params) : e.run(`DELETE FROM ${lh}`));
}
var ig = class extends g$1 {
	constructor(e, t) {
		super(`Unsafe ${e} "${function(e) {
			let t = typeof e == `string` ? e : String(e);
			return t.length > 48 ? `${t.slice(0, 48)}…` : t;
		}(t)}": must not be empty, contain ".", "/", "\\", or null bytes`), this.name = `UnsafeEntityIdError`;
	}
	static is(e) {
		return e instanceof Error && e.name === `UnsafeEntityIdError`;
	}
};
function Y(e, t) {
	if (t.length === 0 || t.includes(`.`) || t.includes(`/`) || t.includes(`\\`) || t.includes(`\0`)) throw new ig(e, t);
}
const ag = `events INDEXED BY events_by_correlation`;
function og(e, t) {
	return t === void 0 ? `${e} IS NULL` : `(${e} IS NULL OR ${e} = ?)`;
}
function sg(e) {
	return e === void 0 ? [] : [e];
}
function cg(e, t) {
	return {
		correlationId: t.correlation_id,
		key: t.key,
		tag: t.tag,
		concurrency: t.concurrency,
		leaseTtlMs: t.lease_ttl_ms,
		...t.closed_reason !== null && { closed: {
			runId: e,
			correlationId: t.correlation_id,
			reason: t.closed_reason,
			...t.fencing_token !== null && { fencingToken: t.fencing_token },
			closedAtMs: t.closed_at_ms ?? 0
		} }
	};
}
var lg = class {
	db;
	tag;
	constructor(e, t) {
		this.db = e, this.tag = t;
	}
	getRun(e) {
		let t = this.db.get(`SELECT doc, tag, seq, seq_in_band FROM runs WHERE run_id = ? AND ${og(`tag`, this.tag)}`, e, ...sg(this.tag));
		return t ? {
			run: W(t.doc),
			tag: t.tag,
			seq: Number(t.seq),
			seqInBand: Number(t.seq_in_band)
		} : null;
	}
	getRunStatus(e) {
		return this.db.get(`SELECT status FROM runs WHERE run_id = ? AND ${og(`tag`, this.tag)}`, e, ...sg(this.tag))?.status ?? null;
	}
	getRunAnyTag(e) {
		let t = this.db.get(`SELECT doc, tag, seq, seq_in_band FROM runs WHERE run_id = ?`, e);
		return t ? {
			run: W(t.doc),
			tag: t.tag,
			seq: Number(t.seq),
			seqInBand: Number(t.seq_in_band)
		} : null;
	}
	runExistsAnyTag(e) {
		return this.db.get(`SELECT 1 AS one FROM runs WHERE run_id = ?`, e) !== void 0;
	}
	insertRun(e) {
		this.db.run(`INSERT INTO runs (run_id, tag, workflow_name, status, created_at, seq, seq_in_band, doc)
       VALUES (?, ?, ?, ?, ?, 0, 1, ?)`, e.runId, this.tag ?? null, e.workflowName, e.status, e.createdAt.getTime(), y(e));
	}
	updateRun(e) {
		this.db.run(`UPDATE runs SET status = ?, doc = ? WHERE run_id = ?`, e.status, y(e), e.runId);
	}
	advanceInBand(e) {
		this.db.run(`UPDATE runs SET seq_in_band = seq_in_band + 1 WHERE run_id = ?`, e);
	}
	topSeq(e) {
		let t = this.db.get(`SELECT MAX(seq) AS seq FROM events WHERE run_id = ?`, e);
		return Number(t?.seq ?? 0);
	}
	appendEvent(e) {
		let t = this.topSeq(e.runId) + 1, n = {
			...e,
			eventId: ef$1(t)
		};
		return this.db.run(`INSERT INTO events (run_id, seq, event_type, correlation_id, doc)
       VALUES (?, ?, ?, ?, ?)`, n.runId, t, n.eventType, n.correlationId ?? null, y(n)), this.db.run(`UPDATE runs SET seq = ? WHERE run_id = ?`, t, n.runId), n;
	}
	getEvent(e, t) {
		let n = X$2(t);
		if (n === null) return null;
		let r = this.db.get(`SELECT doc FROM events WHERE run_id = ? AND seq = ?`, e, n);
		return r ? W(r.doc) : null;
	}
	getEventAt(e, t) {
		let n = this.db.get(`SELECT doc FROM events WHERE run_id = ? AND seq = ?`, e, t);
		return n ? W(n.doc) : null;
	}
	findEvent(e, t, n) {
		let r = this.db.get(`SELECT doc FROM ${ag}
       WHERE run_id = ? AND correlation_id = ? AND event_type = ?
       ORDER BY seq LIMIT 1`, e, t, n);
		return r ? W(r.doc) : null;
	}
	listEvents(e, t) {
		let n = t.sortOrder ?? `asc`, r = Math.max(1, t.limit ?? 20), i = e_(t.cursor), a = t.correlationId === void 0 ? `events` : ag, o = (r, i) => {
			let o = [`run_id = ?`], s = [e];
			return t.correlationId !== void 0 && (o.push(`correlation_id = ?`), s.push(t.correlationId)), r !== null && (o.push(n === `asc` ? `seq > ?` : `seq < ?`), s.push(r)), this.db.all(`SELECT seq, doc FROM ${a} WHERE ${o.join(` AND `)}
         ORDER BY seq ${n === `asc` ? `ASC` : `DESC`} LIMIT ?`, ...s, i);
		}, s = (e, t) => {
			let n = e.at(-1);
			return {
				data: e,
				cursor: n ? dg(n.eventId) : null,
				hasMore: t
			};
		}, { maxBytes: c } = t;
		if (c === void 0) {
			let e = o(i, r + 1), t = e.length > r;
			return s((t ? e.slice(0, r) : e).map((e) => W(e.doc)), t);
		}
		return this.db.snapshot(() => {
			let e = [], t = 0, n = i;
			for (;;) {
				let i = Math.min(64, r - e.length + 1), a = o(n, i);
				for (let i of a) {
					if (e.length === r || e.length > 0 && t + i.doc.length > c) return s(e, !0);
					t += i.doc.length, e.push(W(i.doc)), n = Number(i.seq);
				}
				if (a.length < i) return s(e, !1);
			}
		});
	}
	eventsBetween(e, t, n) {
		return this.db.all(`SELECT doc FROM events WHERE run_id = ? AND seq > ? AND seq < ? ORDER BY seq`, e, t, n).map((e) => W(e.doc));
	}
	rewriteEvent(e) {
		let t = X$2(e.eventId);
		t !== null && this.db.run(`UPDATE events SET doc = ? WHERE run_id = ? AND seq = ?`, y(e), e.runId, t);
	}
	getStep(e, t) {
		let n = this.db.get(`SELECT doc FROM steps WHERE run_id = ? AND step_id = ?`, e, t);
		return n ? W(n.doc) : null;
	}
	insertStep(e) {
		this.db.run(`INSERT INTO steps (run_id, step_id, created_at, doc) VALUES (?, ?, ?, ?)`, e.runId, e.stepId, e.createdAt.getTime(), y(e));
	}
	updateStep(e) {
		this.db.run(`UPDATE steps SET doc = ? WHERE run_id = ? AND step_id = ?`, y(e), e.runId, e.stepId);
	}
	getWait(e, t) {
		let n = this.db.get(`SELECT doc FROM waits WHERE run_id = ? AND wait_id = ?`, e, t);
		return n ? W(n.doc) : null;
	}
	insertWait(e, t) {
		this.db.run(`INSERT INTO waits (run_id, wait_id, doc) VALUES (?, ?, ?)`, t.runId, e, y(t));
	}
	updateWait(e, t) {
		this.db.run(`UPDATE waits SET doc = ? WHERE run_id = ? AND wait_id = ?`, y(t), t.runId, e);
	}
	hasCorrelationEventAfter(e, t, n) {
		return this.db.get(`SELECT seq FROM ${ag}
         WHERE run_id = ? AND correlation_id = ? AND seq > ?
         LIMIT 1`, e, t, n) !== void 0;
	}
	getRateTat(e) {
		return this.db.get(`SELECT tat_us FROM rate_limits WHERE tag = ? AND key = ?`, this.tag ?? ``, e)?.tat_us;
	}
	setRateTat(e, t) {
		this.db.run(`INSERT INTO rate_limits (tag, key, tat_us) VALUES (?, ?, ?)
       ON CONFLICT (tag, key) DO UPDATE SET tat_us = excluded.tat_us`, this.tag ?? ``, e, t);
	}
	getLockState(e, t = this.tag ?? ``) {
		let n = this.db.get(`SELECT state FROM locks WHERE tag = ? AND key = ?`, t, e);
		return n ? W(n.state) : p$3();
	}
	setLockState(e, t, n = this.tag ?? ``) {
		this.db.run(`INSERT INTO locks (tag, key, state) VALUES (?, ?, ?)
       ON CONFLICT (tag, key) DO UPDATE SET state = excluded.state`, n, e, y(t));
	}
	recordLockCall(e, t, n) {
		this.db.run(`INSERT INTO lock_calls (run_id, correlation_id, tag, key, concurrency, lease_ttl_ms)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (run_id, correlation_id) DO NOTHING`, e, t, this.tag ?? ``, n.key, n.concurrency, n.leaseTtlMs);
	}
	getLockCall(e, t) {
		let n = this.db.get(`SELECT correlation_id, key, tag, concurrency, lease_ttl_ms, closed_reason,
              fencing_token, closed_at_ms
       FROM lock_calls WHERE run_id = ? AND correlation_id = ?`, e, t);
		return n ? cg(e, n) : void 0;
	}
	listLockCalls(e) {
		return this.db.all(`SELECT correlation_id, key, tag, concurrency, lease_ttl_ms, closed_reason,
                fencing_token, closed_at_ms
         FROM lock_calls WHERE run_id = ? ORDER BY correlation_id`, e).map((t) => cg(e, t));
	}
	closeLockCalls(e) {
		for (let t of e) this.db.run(`UPDATE lock_calls SET closed_reason = ?, fencing_token = ?, closed_at_ms = ?
         WHERE run_id = ? AND correlation_id = ?`, t.reason, t.fencingToken ?? null, t.closedAtMs, t.runId, t.correlationId);
	}
	getHook(e) {
		let t = this.db.get(`SELECT doc FROM hooks WHERE hook_id = ?`, e);
		return t ? W(t.doc) : null;
	}
	upsertHook(e) {
		this.db.run(`INSERT INTO hooks (hook_id, run_id, token, tag, created_at, doc) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (hook_id) DO UPDATE SET run_id = excluded.run_id, token = excluded.token,
         tag = excluded.tag, created_at = excluded.created_at, doc = excluded.doc`, e.hookId, e.runId, e.token, this.tag ?? null, e.createdAt.getTime(), y(e));
	}
	deleteHook(e) {
		this.db.run(`DELETE FROM hooks WHERE hook_id = ?`, e);
	}
	getDisposal(e) {
		let t = this.db.get(`SELECT run_id, force_claimed_by FROM hook_disposals WHERE hook_id = ?`, e);
		return t ? {
			runId: t.run_id,
			...t.force_claimed_by ? { forceClaimedBy: W(t.force_claimed_by) } : {}
		} : null;
	}
	insertDisposal(e, t, n) {
		return this.db.run(`INSERT INTO hook_disposals (hook_id, run_id, force_claimed_by) VALUES (?, ?, ?)
         ON CONFLICT (hook_id) DO NOTHING`, e, t, n ? y(n) : null) > 0;
	}
	getTokenOwner(e) {
		let t = this.db.get(`SELECT hook_id, run_id, retention_until FROM hook_tokens WHERE token = ?`, e);
		return t ? {
			hookId: t.hook_id,
			runId: t.run_id,
			retentionUntil: t.retention_until === null ? null : Number(t.retention_until)
		} : null;
	}
	setTokenOwner(e, t, n, r) {
		this.db.run(`INSERT INTO hook_tokens (token, hook_id, run_id, retention_until) VALUES (?, ?, ?, ?)
       ON CONFLICT (token) DO UPDATE SET hook_id = excluded.hook_id, run_id = excluded.run_id,
         retention_until = excluded.retention_until`, e, t, n, r ? r.getTime() : null);
	}
	releaseToken(e, t) {
		this.db.run(`DELETE FROM hook_tokens WHERE token = ? AND hook_id = ?`, e, t);
	}
};
const ug = `key:`;
function dg(e) {
	return `${ug}${e}`;
}
function e_(e) {
	if (!e) return null;
	let t = e;
	return t.startsWith(ug) ? t = t.slice(4) : t.includes(`|`) && (t = t.slice(t.indexOf(`|`) + 1)), X$2(t);
}
function t_(e, t) {
	return `${e.toISOString()}|${t}`;
}
function n_(e) {
	if (!e) return null;
	let [t, n] = e.split(`|`), r = new Date(t).getTime();
	return Number.isFinite(r) ? {
		timeMs: r,
		id: n || null
	} : null;
}
function r_(e, t, n, r) {
	let i = n_(e);
	if (!i) return null;
	let a = t === `asc` ? `>` : `<`;
	return i.id === null ? {
		sql: `${n} ${a} ?`,
		params: [i.timeMs]
	} : {
		sql: `(${n} ${a} ? OR (${n} = ? AND ${r} ${a} ?))`,
		params: [
			i.timeMs,
			i.timeMs,
			i.id
		]
	};
}
function X(e, t, n) {
	return new g$1(`${e}: ${t} ${n}`, {
		code: `INVALID_ARGUMENT`,
		field: t
	});
}
function i_(e) {
	return new g$1(e, { status: 404 });
}
function a_(e, t, n) {
	let r = t?.limit;
	if (r === void 0) return 40;
	if (!Number.isInteger(r) || r < 1 || r > n) throw X(e, `pagination.limit`, `must be an integer between 1 and ${n} (received ${r})`);
	return r;
}
function o_(e, t, n) {
	if (t === void 0 && n === void 0) return;
	if (t === void 0 || n === void 0) throw X(e, t === void 0 ? `startTime` : `endTime`, `is required when ${t === void 0 ? `endTime` : `startTime`} is provided; supply both or neither`);
	let r = new Date(t).getTime(), i = new Date(n).getTime();
	if (!Number.isFinite(r)) throw X(e, `startTime`, `must be a parseable datetime, received ${JSON.stringify(t)}`);
	if (!Number.isFinite(i)) throw X(e, `endTime`, `must be a parseable datetime, received ${JSON.stringify(n)}`);
	if (r > i) throw X(e, `startTime`, `must be before or equal to endTime (received startTime=${JSON.stringify(t)}, endTime=${JSON.stringify(n)})`);
	return {
		start: r,
		end: i
	};
}
function Z(e, t) {
	return `COALESCE(json_extract(${e}, '${t}.value'), json_extract(${e}, '${t}'))`;
}
const s_ = Z(`doc`, `$.createdAt`), c_ = `events_hook_creations`, l_ = `
  CREATE INDEX IF NOT EXISTS ${c_}
  ON events (run_id, ${s_}, correlation_id)
  WHERE event_type IN ('hook_created', 'hook_conflict')
`;
function Q(e) {
	if (e == null) return;
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? void 0 : t;
}
function $(e) {
	return typeof e == `string` ? e : void 0;
}
function u_(e) {
	if (typeof e == `number`) return e;
	if (typeof e == `bigint`) return Number(e);
}
function d_(e) {
	if (e === 1 || e === 1n || e === !0) return !0;
	if (e === 0 || e === 0n || e === !1) return !1;
}
function e1(e) {
	return new Date(e).toISOString();
}
function t1(e, t, n) {
	let r = e.length > t, i = r ? e.slice(0, t) : e, a = i.at(-1);
	return {
		data: i,
		cursor: a ? n(a) : null,
		hasMore: r
	};
}
function n1(e, t, n, r) {
	let i = (n?.sortOrder ?? `asc`) === `asc` ? 1 : -1, a = (e, t, n, r) => i * (e - n || (t < r ? -1 : +(t > r))), o = [...e].sort((e, n) => a(e.createdAt.getTime(), t(e), n.createdAt.getTime(), t(n))), s = n_(n?.cursor);
	return s && (o = o.filter((e) => {
		let n = i * (e.createdAt.getTime() - s.timeMs);
		return s.id === null ? n > 0 : a(e.createdAt.getTime(), t(e), s.timeMs, s.id) > 0;
	})), t1(o.slice(0, r + 1), r, (e) => t_(e.createdAt, t(e)));
}
const r1 = `run_id, status, workflow_name, created_at,
  json_extract(doc, '$.deploymentId') AS deployment_id,
  json_extract(doc, '$.specVersion') AS spec_version,
  json_extract(doc, '$.attributes') AS attributes,
  ${Z(`doc`, `$.updatedAt`)} AS updated_at,
  ${Z(`doc`, `$.startedAt`)} AS started_at,
  ${Z(`doc`, `$.completedAt`)} AS completed_at,
  json_extract(doc, '$.errorCode') AS error_code,
  json_extract(doc, '$.executionContext.workflowCoreVersion') AS core_version`;
function i1(e) {
	let t = new Date(Number(e.created_at)), n = {};
	if (typeof e.attributes == `string`) try {
		n = JSON.parse(e.attributes) ?? {};
	} catch {}
	return {
		runId: e.run_id,
		status: e.status,
		deploymentId: $(e.deployment_id) ?? ``,
		workflowName: e.workflow_name,
		specVersion: u_(e.spec_version),
		attributes: n,
		createdAt: t,
		updatedAt: Q(e.updated_at) ?? t,
		startedAt: Q(e.started_at),
		completedAt: Q(e.completed_at),
		errorCode: $(e.error_code),
		workflowCoreVersion: $(e.core_version)
	};
}
const a1 = `run_id, step_id, created_at,
  json_extract(doc, '$.stepName') AS step_name,
  json_extract(doc, '$.status') AS status,
  json_extract(doc, '$.attempt') AS attempt,
  ${Z(`doc`, `$.updatedAt`)} AS updated_at,
  ${Z(`doc`, `$.startedAt`)} AS started_at,
  ${Z(`doc`, `$.completedAt`)} AS completed_at,
  ${Z(`doc`, `$.retryAfter`)} AS retry_after`;
function o1(e) {
	let t = new Date(Number(e.created_at));
	return {
		runId: e.run_id,
		stepId: e.step_id,
		stepName: $(e.step_name),
		status: e.status,
		attempt: u_(e.attempt),
		createdAt: t,
		updatedAt: Q(e.updated_at) ?? t,
		startedAt: Q(e.started_at),
		completedAt: Q(e.completed_at),
		retryAfter: Q(e.retry_after)
	};
}
const s1 = (e) => `${e}.seq AS seq,
  ${e}.event_type AS event_type,
  ${e}.correlation_id AS correlation_id,
  json_extract(${e}.doc, '$.eventId') AS event_id,
  json_extract(${e}.doc, '$.specVersion') AS spec_version,
  ${Z(`${e}.doc`, `$.createdAt`)} AS created_at,
  ${Z(`${e}.doc`, `$.eventData.resumeAt`)} AS resume_at,
  ${Z(`${e}.doc`, `$.eventData.retryAfter`)} AS retry_after,
  json_extract(${e}.doc, '$.eventData.errorCode') AS error_code,
  json_extract(${e}.doc, '$.eventData.stepName') AS step_name,
  json_extract(${e}.doc, '$.eventData.isWebhook') AS is_webhook,
  json_extract(${e}.doc, '$.eventData.isSystem') AS is_system,
  json_extract(${e}.doc, '$.eventData.startHook.token') IS NOT NULL AS has_start_hook`;
function c1(e, t, n) {
	let r = Q(n.created_at);
	if (!r) return;
	let i = function(e, t) {
		if (t.event_type !== `run_created` || !d_(t.has_start_hook)) return null;
		try {
			return w$2(e);
		} catch {
			return null;
		}
	}(t, n), a = i ?? (n.event_type === `hook_created` || n.event_type === `hook_conflict` ? n.correlation_id : null);
	if (a !== null) {
		if (e.has(a)) return;
		e.set(a, {
			runId: t,
			hookId: a,
			status: n.event_type === `hook_conflict` ? `conflict` : `created`,
			createdAt: r,
			updatedAt: r,
			isWebhook: i ? !1 : d_(n.is_webhook) ?? !1,
			isSystem: i ? !1 : d_(n.is_system) ?? !1
		});
		return;
	}
	let o = n.correlation_id ? e.get(n.correlation_id) : void 0;
	o && (n.event_type === `hook_received` ? (o.status !== `disposed` && (o.status = `received`), o.receivedAt = r, o.updatedAt = r) : n.event_type === `hook_disposed` && (o.status = `disposed`, o.disposedAt = r, o.updatedAt = r));
}
function l1(e) {
	return e === void 0 || !eo(e.status) ? !1 : ce$1(e.attributes).mode === `none` || e.expiredAt !== void 0 && new Date(e.expiredAt).getTime() <= Date.now();
}
function u1(e, t, { purgedBefore: n = !1 } = {}) {
	for (let n of e.all(`SELECT step_id, doc FROM steps WHERE run_id = ?`, t)) e0(e, t, n.step_id, n.doc);
	let r = ng(e, t), i = new dh(), a = 0, o = e.all(`SELECT seq, event_type, doc, ${sh} AS bytes
     FROM events WHERE run_id = ?`, t);
	for (let e of o) a = Math.max(a, Number(e.seq)), r && Number(e.seq) <= r.seq || i.add(e.event_type, e.bytes);
	i.byEntity.stream = ch(e, t), r ? tg(e, t, {
		seq: a,
		byEntity: d1(r.byEntity, i.byEntity)
	}) : n || tg(e, t, {
		seq: a,
		byEntity: i.byEntity
	});
	for (let n of o) t0(e, t, n.seq, n.doc);
	for (let n of e.all(`SELECT hook_id, doc FROM hooks WHERE run_id = ?`, t)) {
		let t = W(n.doc);
		t.metadata = void 0, e.run(`UPDATE hooks SET doc = ? WHERE hook_id = ?`, y(t), n.hook_id);
	}
	(function(e, t) {
		let n = e.all(`SELECT DISTINCT name, tag FROM stream_chunks WHERE run_id = ?`, t);
		e.run(`DELETE FROM stream_chunks WHERE run_id = ?`, t);
		for (let { name: r, tag: i } of n) e.run(`INSERT INTO stream_chunks (name, idx, run_id, tag, data, eof) VALUES (?, 0, ?, ?, NULL, 1)`, r, t, i);
	})(e, t), e.run(`DELETE FROM snapshots WHERE run_id = ?`, t);
}
function d1(e, t) {
	return {
		run: e.run + t.run,
		step: e.step + t.step,
		hook: e.hook + t.hook,
		stream: e.stream + t.stream
	};
}
function e0(e, t, n, r) {
	let i = W(r);
	i.input = void 0, i.output = void 0, i.error = void 0, e.run(`UPDATE steps SET doc = ? WHERE run_id = ? AND step_id = ?`, y(i), t, n);
}
function t0(e, t, n, r) {
	let i = W(r), a = i.eventData;
	if (a && typeof a == `object`) {
		for (let e of x$1(String(i.eventType))) delete a[e];
		if (i.eventType === `run_created` || i.eventType === `run_started`) {
			delete a.dynamicWorkflowCode, delete a.dynamicWorkflowCodeRef;
			let e = a.startHook;
			e && typeof e == `object` && delete e.metadata;
		}
		e.run(`UPDATE events SET doc = ? WHERE run_id = ? AND seq = ?`, y(i), t, n);
	}
}
const n0 = new EventEmitter();
n0.setMaxListeners(0);
function r0(e, t, n) {
	return t <= 0 || n?.aborted ? Promise.resolve() : new Promise((r) => {
		let i = `run:${e}`, a = !1, o = () => {
			a || (a = !0, clearTimeout(s), n0.off(i, o), n?.removeEventListener(`abort`, o), r());
		}, s = setTimeout(o, t);
		n0.once(i, o), n?.addEventListener(`abort`, o, { once: !0 });
	});
}
function i0(e, t) {
	return {
		...e,
		hookId: w$2(t)
	};
}
const a0 = ne$1();
function o0(e, t) {
	o$1(`[world-local] start Hook: ${e}`, t);
}
function s0(e, t) {
	return new g$1(e, {
		status: 400,
		code: "START_HOOK_ADMISSION_REJECTED",
		reason: t
	});
}
var c0 = class extends Error {
	refusal;
	constructor(e) {
		super(`recorded refusal`), this.refusal = e;
	}
};
function l0(e, t, n, r) {
	return {
		runId: e,
		deploymentId: t.deploymentId,
		status: `pending`,
		workflowName: t.workflowName,
		specVersion: n,
		executionContext: t.executionContext,
		input: t.input,
		output: void 0,
		error: void 0,
		startedAt: void 0,
		completedAt: void 0,
		attributes: t.attributes ?? {},
		encryptionPublicKey: t.encryptionPublicKey,
		dynamicWorkflowCode: t.dynamicWorkflowCode,
		...t.startHook ? { startHook: i0(t.startHook, e) } : {},
		createdAt: r,
		updatedAt: r
	};
}
function u0(e, t) {
	return {
		...e,
		input: void 0,
		output: void 0,
		error: void 0,
		dynamicWorkflowCode: void 0,
		...e.startHook?.metadata !== void 0 && { startHook: {
			...e.startHook,
			metadata: void 0
		} },
		expiredAt: t
	};
}
function d0(e, t) {
	if (t === `none`) {
		let { dynamicWorkflowCode: t, ...n } = e;
		return {
			...n,
			input: void 0,
			output: void 0
		};
	}
	return e;
}
function ev(e, t) {
	return t === `none` ? {
		...e,
		input: void 0,
		output: void 0
	} : e;
}
function tv(e, t) {
	if (t === `none`) {
		let { metadata: t, ...n } = e;
		return n;
	}
	return e;
}
const nv = `event_type LIKE 'step\\_%' ESCAPE '\\'`, rv = `
  SELECT event_type,
         COUNT(*) AS events,
         SUM(${sh}) AS bytes
  FROM events
  WHERE run_id = ?1 AND seq > ?2 AND seq <= ?3 AND NOT (${nv})
  GROUP BY event_type
`, iv = `
  SELECT correlation_id,
         COUNT(*) AS events,
         SUM(event_type = 'step_created') AS created,
         SUM(event_type = 'step_started') AS started,
         SUM(event_type = 'step_completed') AS completed,
         SUM(event_type = 'step_failed') AS failed,
         SUM(event_type = 'step_retrying') AS retries,
         SUM(${sh}) AS bytes
  FROM events
  WHERE run_id = ?1 AND seq > ?2 AND seq <= ?3 AND ${nv}
  GROUP BY correlation_id
`, av = `
  SELECT json_extract(doc, '$.eventData.token') AS token
  FROM ${ag}
  WHERE run_id = ? AND correlation_id = ?
    AND event_type IN ('hook_created', 'hook_conflict')
  ORDER BY seq LIMIT 1
`, ov = `
  SELECT event_type, SUM(${sh}) AS bytes
  FROM events
  WHERE run_id = ? AND seq > ?
  GROUP BY event_type
`, sv = () => ({
	countedSeq: 0,
	finished: !1,
	eventTypes: /* @__PURE__ */ new Map(),
	steps: /* @__PURE__ */ new Map(),
	hooks: /* @__PURE__ */ new Map(),
	waitIds: /* @__PURE__ */ new Set()
});
function cv(e, t, n, r, i) {
	if (!(i <= r)) {
		for (let a of e.all(rv, t, r, i)) {
			let e = n.eventTypes.get(a.event_type) ?? {
				events: 0,
				bytes: 0
			};
			e.events += Number(a.events), e.bytes += Number(a.bytes ?? 0), n.eventTypes.set(a.event_type, e);
		}
		for (let a of e.all(iv, t, r, i)) {
			let r = a.correlation_id ?? ``, i = n.steps.get(r);
			i || (i = {
				name: a.correlation_id === null ? null : e.get(`
  SELECT json_extract(doc, '$.stepName') AS step_name
  FROM steps WHERE run_id = ? AND step_id = ?
`, t, a.correlation_id)?.step_name ?? null,
				events: 0,
				created: 0,
				started: 0,
				completed: 0,
				failed: 0,
				retries: 0,
				bytes: 0
			}, n.steps.set(r, i)), i.events += Number(a.events), i.created += Number(a.created), i.started += Number(a.started), i.completed += Number(a.completed), i.failed += Number(a.failed), i.retries += Number(a.retries), i.bytes += Number(a.bytes ?? 0);
		}
		for (let a of e.all(`
  SELECT correlation_id, COUNT(*) AS events
  FROM events
  WHERE run_id = ?1 AND seq > ?2 AND seq <= ?3
    AND correlation_id IS NOT NULL AND substr(event_type, 1, 5) = 'hook_'
  GROUP BY correlation_id
`, t, r, i)) {
			let r = n.hooks.get(a.correlation_id);
			r || (r = {
				token: lv(e, t, a.correlation_id),
				events: 0
			}, n.hooks.set(a.correlation_id, r)), r.events += Number(a.events);
		}
		for (let a of e.all(`
  SELECT DISTINCT correlation_id
  FROM events
  WHERE run_id = ?1 AND seq > ?2 AND seq <= ?3
    AND correlation_id IS NOT NULL AND substr(event_type, 1, 5) = 'wait_'
`, t, r, i)) n.waitIds.add(a.correlation_id);
		n.countedSeq = i;
	}
}
function lv(e, t, n) {
	let r = e.get(av, t, n);
	if (typeof r?.token == `string` && r.token) return r.token;
	let i = e.get(`SELECT token FROM hooks WHERE hook_id = ?`, n), a;
	if (typeof i?.token == `string` && i.token) return i.token;
	try {
		a = w$2(t);
	} catch {
		return null;
	}
	if (n !== a) return null;
	let o = e.get(`
  SELECT json_extract(doc, '$.eventData.startHook.token') AS token
  FROM events
  WHERE run_id = ? AND event_type = 'run_created'
  LIMIT 1
`, t);
	return typeof o?.token == `string` && o.token ? o.token : null;
}
const uv = () => new Promise((e) => setImmediate(e));
function dv(e, t, n = {}) {
	let r = n.maxRuns ?? 64, i = n.batchTargetMs ?? 10, a = n.maxBatchRows ?? 4096, o = n.initialBatchRows ?? 4, s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map(), l = (e, t) => {
		for (s.delete(e), s.set(e, t); s.size > r;) s.delete(s.keys().next().value);
	}, u = (n) => e.get(`SELECT status, workflow_name, seq FROM runs WHERE run_id = ? AND ${og(`tag`, t)}`, n, ...sg(t));
	async function d(t, r, s) {
		let c = o;
		for (; r.countedSeq < s;) {
			let o = Number(e.get(`
  SELECT MAX(seq) AS seq FROM (
    SELECT seq FROM events WHERE run_id = ? AND seq > ? ORDER BY seq LIMIT ?
  )
`, t, r.countedSeq, c)?.seq ?? s), l = performance.now();
			cv(e, t, r, r.countedSeq, Math.min(o, s));
			let u = performance.now() - l;
			c = Math.max(1, Math.min(a, c * 2, Math.round(c * i / Math.max(u, .1)))), r.countedSeq < s && (await n.onBatch?.(t, r.countedSeq), await uv());
		}
	}
	async function f(t) {
		let r = u(t);
		if (!r) throw s.delete(t), new tt$1(t);
		let i = s.get(t) ?? sv();
		Number(r.seq) < i.countedSeq && (i = sv());
		let a = !eo(r.status) || i.countedSeq > 0 && !i.finished;
		await d(t, i, Number(r.seq));
		let o = e.snapshot(() => {
			let r = u(t);
			if (!r) return null;
			let o = Number(r.seq), s = eo(r.status);
			o < i.countedSeq && (i = sv(), a = !s), cv(e, t, i, i.countedSeq, o);
			let c = ch(e, t), l = function(e, t, n) {
				let r = ng(e, t);
				if (!r) return null;
				let i = new dh();
				for (let n of e.all(ov, t, r.seq)) i.add(n.event_type, Number(n.bytes ?? 0));
				return {
					run: r.byEntity.run + i.byEntity.run,
					step: r.byEntity.step + i.byEntity.step,
					hook: r.byEntity.hook + i.byEntity.hook,
					stream: r.byEntity.stream + n
				};
			}(e, t, c) ?? void 0, d = l !== void 0 || s && Number(e.get(`
  SELECT json_extract(doc, '$.expiredAt') IS NOT NULL AS purged
  FROM runs WHERE run_id = ?
`, t)?.purged) === 1;
			return d && a && i.countedSeq > 0 && (n.onRecount?.(t), i = sv(), cv(e, t, i, 0, o)), i.finished = s, {
				run: r,
				streamBytes: c,
				dataPurged: d,
				savedDataWritten: l
			};
		});
		if (!o) throw s.delete(t), new tt$1(t);
		return l(t, i), op$1({
			runId: t,
			status: o.run.status,
			workflowName: o.run.workflow_name,
			eventGroups: function(e) {
				return [...e.eventTypes].map(([e, t]) => ({
					eventType: e,
					events: t.events,
					bytes: t.bytes
				}));
			}(i),
			stepGroups: function(e) {
				let t = /* @__PURE__ */ new Map();
				for (let n of e.steps.values()) {
					let e = t.get(n.name);
					e || (e = {
						stepName: n.name,
						steps: 0,
						events: 0,
						created: 0,
						started: 0,
						completed: 0,
						failed: 0,
						retries: 0,
						restarts: 0,
						bytes: 0
					}, t.set(n.name, e)), e.steps += 1, e.events += n.events, e.created += n.created, e.started += n.started, e.completed += n.completed, e.failed += n.failed, e.retries += n.retries, e.restarts += Math.min(n.retries, Math.max(0, n.started - 1)), e.bytes += n.bytes;
				}
				return [...t.values()];
			}(i),
			streamBytes: o.streamBytes,
			dataPurged: o.dataPurged,
			savedDataWritten: o.savedDataWritten,
			hookGroups: function(e) {
				return [...e.hooks].map(([e, t]) => ({
					hookId: e,
					token: t.token,
					events: t.events
				}));
			}(i),
			calls: { wait: i.waitIds.size },
			billed: !1,
			dataRetained: null
		});
	}
	return { async getRun(e) {
		Y(`runId`, e);
		let t = (c.get(e) ?? Promise.resolve()).catch(() => {}).then(() => f(e));
		c.set(e, t);
		try {
			return await t;
		} finally {
			c.get(e) === t && c.delete(e);
		}
	} };
}
const ey = e(`@workflow/world-local//streamSignals`, 1, () => {
	let e = new EventEmitter();
	return e.setMaxListeners(0), { emitter: e };
});
function ty(e, t) {
	return `${e.file}\0${t}`;
}
function ny(e) {
	return typeof e == `string` ? new TextEncoder().encode(e) : e;
}
function ry(e$3) {
	let t = e$3 ? Object.fromEntries(Object.entries(e$3).filter(([, e]) => e !== void 0)) : {}, n = {
		...ss.value,
		...t
	};
	(function(e) {
		if (ro.warnedAboutVercelDeployment || !process.env.VERCEL_DEPLOYMENT_ID) return;
		let t = n$1.resolve(e);
		(function(e, t) {
			return e === t || e.startsWith(`${t}${n$1.sep}`);
		})(t, tmpdir()) || (ro.warnedAboutVercelDeployment = !0, console.warn(`[workflow] Warning: the local (filesystem) world is running inside a Vercel deployment, writing to ${t}. That filesystem is read-only, so workflow runs will fail before their first step. The world is selected from the environment when the process starts: the Vercel world is used when VERCEL_DEPLOYMENT_ID is set, unless WORKFLOW_TARGET_WORLD says otherwise. Unset WORKFLOW_TARGET_WORLD in this deployment, or set WORKFLOW_TARGET_WORLD=vercel, to use the Vercel world.`));
	})(n.dataDir);
	let r = n.tag, i = function(e$2, t) {
		let n = n$1.resolve(e$2), r = function(e$1) {
			let { byDir: t } = e(`@workflow/world-local//queueAuthKeyFiles`, 1, () => ({ byDir: /* @__PURE__ */ new Map() })), n = t.get(e$1);
			return n || (n = {
				key: void 0,
				regenerated: void 0,
				writer: !1,
				reloading: void 0,
				lastReloadAt: -1 / 0,
				loggedWriteFailure: !1
			}, t.set(e$1, n)), n;
		}(n), i = () => {
			if (r.reloading) return r.reloading;
			let e = (async () => {
				r.regenerated && await r.regenerated;
				let e = await nh(n);
				return e ? r.key = e : r.writer && r.key && await rh(n, r.key).catch((e) => ih(r, n, e)), r.key;
			})().finally(() => {
				r.reloading = void 0;
			});
			return r.reloading = e, e;
		};
		return t === `regenerate` && !r.regenerated && (r.writer = !0, r.key = r$2(), r.regenerated = rh(n, r.key).catch((e) => ih(r, n, e)), c$3(n, {
			current: () => r.key,
			reload: async () => {
				let e = Date.now();
				return !r.reloading && e - r.lastReloadAt < 250 ? r.key : (r.lastReloadAt = e, i());
			}
		})), {
			async current() {
				return r.regenerated && await r.regenerated, r.key === void 0 && !r.writer ? i() : r.key;
			},
			reload: i,
			async restore() {
				r.writer && r.key && await rh(n, r.key).catch((e) => ih(r, n, e));
			},
			async written() {
				r.regenerated && await r.regenerated;
			}
		};
	}(n.dataDir, n.queueAuthKey ?? `regenerate`), c = eh(n, {
		queueAuthKey: i,
		...n.readUnstampedRunSpec !== !1 && { runSpecVersion: async (e) => {
			try {
				return (await h.runs.get(e, { resolveData: `none` })).specVersion;
			} catch {}
		} }
	}), { clearCache: l, analytics: p, ...h } = function(e, t) {
		let n = nu(e), r = function(e, t) {
			let n = new lg(e, t), r = (async (e, t) => {
				Y(`runId`, e);
				let r = n.getRun(e);
				if (!r) throw new tt$1(e);
				return d0(r.run, t?.resolveData ?? `all`);
			});
			function i(t) {
				let r = n.getRun(t);
				if (!r) return {
					runId: t,
					outcome: `not_found`
				};
				let { run: i } = r;
				if (!eo(i.status)) return {
					runId: t,
					outcome: `skipped`,
					reason: `run_not_terminal`,
					status: i.status
				};
				let a = /* @__PURE__ */ new Date(), o = i.expiredAt !== void 0 && i.expiredAt.getTime() <= a.getTime();
				return o || n.updateRun(u0(i, a)), u1(e, t, { purgedBefore: o }), {
					runId: t,
					outcome: o ? `already_deleted` : `deleted`
				};
			}
			return {
				get: r,
				waitForTerminalStatus: (async (e, t) => {
					let n = Date.now() + (t?.timeoutMs ?? 0);
					for (;;) {
						let i = await r(e, t);
						if (eo(i.status)) return i;
						let a = n - Date.now();
						if (a <= 0 || t?.signal?.aborted) return i;
						await r0(e, Math.min(a, 100), t?.signal);
					}
				}),
				getMany: (async (e, t) => {
					let r = t?.resolveData ?? `all`;
					return e.map((e) => {
						let t = n.getRun(e);
						return t ? d0(t.run, r) : null;
					});
				}),
				list: (async (n) => {
					let r = n?.resolveData ?? `all`, i = n?.pagination?.sortOrder ?? `desc`, a = Math.max(1, n?.pagination?.limit ?? 200), o = [], s = [];
					if (n?.ownTagOnly && (t === void 0 ? o.push(`tag IS NULL`) : (o.push(`tag = ?`), s.push(t))), n?.workflowName && (o.push(`workflow_name = ?`), s.push(n.workflowName)), n?.status !== void 0) {
						let e = Array.isArray(n.status) ? n.status : [n.status];
						if (e.length === 0) return {
							data: [],
							cursor: null,
							hasMore: !1
						};
						o.push(`status IN (${e.map(() => `?`).join(`, `)})`), s.push(...e);
					}
					let c = r_(n?.pagination?.cursor, i, `created_at`, `run_id`);
					c && (o.push(c.sql), s.push(...c.params));
					let l = i === `asc` ? `ASC` : `DESC`, u = e.all(`SELECT doc FROM runs ${o.length ? `WHERE ${o.join(` AND `)}` : ``}
         ORDER BY created_at ${l}, run_id ${l} LIMIT ?`, ...s, a + 1), d = u.length > a, f = (d ? u.slice(0, a) : u).map((e) => W(e.doc)), p = f.at(-1);
					return {
						data: f.map((e) => d0(e, r)),
						cursor: p ? t_(p.createdAt, p.runId) : null,
						hasMore: d
					};
				}),
				experimentalSetAttributes: async (t, r, i) => (Y(`runId`, t), e.transactAsync(() => {
					let e = n.getRun(t);
					if (!e) throw new tt$1(t);
					rt$1(r, {
						existingKeys: Object.keys(e.run.attributes ?? {}),
						allowReservedAttributes: i?.allowReservedAttributes
					});
					let a = it$1(e.run.attributes, r);
					return n.updateRun({
						...e.run,
						attributes: a,
						updatedAt: /* @__PURE__ */ new Date()
					}), { attributes: a };
				})),
				deleteDataMany: async (t) => {
					let { runIds: n } = ao$1.parse(t), r = [];
					for (let t of n) {
						try {
							Y(`runId`, t);
						} catch {
							r.push({
								runId: t,
								outcome: `not_found`
							});
							continue;
						}
						try {
							r.push(await e.transactAsync(() => i(t)));
						} catch (e) {
							console.error(`[world-local] Failed to delete the data of run "${t}":`, e), r.push({
								runId: t,
								outcome: `failed`,
								code: `internal_error`,
								retryable: !0
							});
						}
					}
					r.some((e) => e.outcome === `deleted` || e.outcome === `already_deleted`) && e.checkpoint();
					let a = (e) => r.filter((t) => t.outcome === e).length;
					return {
						summary: {
							requested: n.length,
							deleted: a(`deleted`),
							alreadyDeleted: a(`already_deleted`),
							skipped: a(`skipped`),
							notCreated: a(`not_created`),
							notFound: a(`not_found`),
							failed: a(`failed`)
						},
						results: r
					};
				}
			};
		}(n, t), i = function(e, t) {
			let n = new lg(e, t);
			return {
				get: (async (e, t, r) => {
					Y(`runId`, e), Y(`stepId`, t);
					let i = n.getStep(e, t);
					if (!i) throw Error(`Step ${t} in run ${e} not found`);
					return ev(i, r?.resolveData ?? `all`);
				}),
				list: (async (t) => {
					Y(`runId`, t.runId);
					let n = t.resolveData ?? `all`, r = t.pagination?.sortOrder ?? `desc`, i = Math.max(1, t.pagination?.limit ?? 20), a = [`run_id = ?`], o = [t.runId], s = r_(t.pagination?.cursor, r, `created_at`, `step_id`);
					s && (a.push(s.sql), o.push(...s.params));
					let c = r === `asc` ? `ASC` : `DESC`, l = e.all(`SELECT doc FROM steps WHERE ${a.join(` AND `)}
         ORDER BY created_at ${c}, step_id ${c} LIMIT ?`, ...o, i + 1), u = l.length > i, d = (u ? l.slice(0, i) : l).map((e) => W(e.doc)), f = d.at(-1);
					return {
						data: n === `none` ? d.map((e) => ev(e, `none`)) : d,
						cursor: f ? t_(f.createdAt, f.stepId) : null,
						hasMore: u
					};
				})
			};
		}(n, t), o = function(e, t) {
			let n = new lg(e, t), r = function() {
				let e = Number(process.env.WORKFLOW_LOCAL_HOOK_RETENTION_LIMIT_DAYS ?? 30);
				if (!Number.isFinite(e) || e <= 0) throw new g$1(`WORKFLOW_LOCAL_HOOK_RETENTION_LIMIT_DAYS must be a positive number`, { status: 400 });
				return e * 864e5;
			}();
			function i(e) {
				if (n.getDisposal(e.hookId)) return !0;
				let t = n.getRunAnyTag(e.runId);
				return t ? eo(t.run.status) ? e.retentionUntil === null || e.retentionUntil <= Date.now() : !1 : !0;
			}
			function o(e, t) {
				n.releaseToken(e, t.hookId);
				let r = n.getHook(t.hookId);
				r && r.token === e && n.deleteHook(t.hookId);
			}
			function c(t) {
				let r = Date.now();
				for (let i of e.all(`SELECT hook_id FROM hooks WHERE run_id = ?`, t)) {
					let e = n.getHook(i.hook_id);
					e && (e.tokenRetentionUntil && new Date(e.tokenRetentionUntil).getTime() > r || (n.releaseToken(e.token, e.hookId), n.deleteHook(e.hookId)));
				}
				e.run(`DELETE FROM waits WHERE run_id = ?`, t);
			}
			function l(r, a, s) {
				let c = e.get(`SELECT token, conflicting_run_id FROM start_hook_rejections WHERE run_id = ?`, r);
				if (c) throw c.token === a.token ? new C$1(c.token, c.conflicting_run_id) : s0(`Workflow run "${r}" was already decided for a different start Hook token`, `token_mismatch`);
				let l = n.getRun(r);
				if (l) {
					if (l.run.startHook?.token !== a.token) throw s0(`Workflow run "${r}" already exists without this start Hook`, `ordinary_run`);
					return {
						status: `existing`,
						run: l
					};
				}
				let u = lf$1(r.replace(/^wrun_/, ``));
				if (u && Date.now() - u.getTime() > 864e5) throw s0(`Workflow run "${r}" is too old to be admitted with a start Hook`, `expired`);
				let d = n.getTokenOwner(a.token);
				if (d) {
					if (!i(d)) throw e.run(`INSERT INTO start_hook_rejections (run_id, tag, token, conflicting_run_id)
           VALUES (?, ?, ?, ?) ON CONFLICT (run_id) DO NOTHING`, r, t ?? null, a.token, d.runId), o0(`refused a candidate`, {
						runId: r,
						conflictingRunId: d.runId
					}), new c0(new C$1(a.token, d.runId));
					o0(`released an ended owner's token to a candidate`, {
						runId: r,
						previousRunId: d.runId
					}), o(a.token, d);
				}
				return s(), o0(`accepted a candidate`, { runId: r }), { status: `created` };
			}
			function u(e) {
				let t = function(e) {
					let t = e.startHook;
					return t ? {
						runId: e.runId,
						hookId: w$2(e.runId),
						token: t.token,
						metadata: t.metadata,
						ownerId: `local-owner`,
						projectId: `local-project`,
						environment: `local`,
						createdAt: e.createdAt,
						specVersion: e.specVersion,
						isWebhook: !1,
						isSystem: !1,
						tokenRetentionUntil: t.tokenRetentionUntil
					} : null;
				}(e);
				t && (n.setTokenOwner(t.token, t.hookId, e.runId, t.tokenRetentionUntil), n.upsertHook(t));
			}
			let p = (e) => e?.resolveData ?? `all`;
			function h(e, t, r) {
				let i = n.listEvents(e, {
					...t,
					sortOrder: `asc`
				});
				return {
					events: r === `all` ? i.data : i.data.map((e) => dr$1(e, r)),
					cursor: i.cursor,
					hasMore: i.hasMore
				};
			}
			function g(e, t, r = 0) {
				let i = {
					key: t.key,
					limit: t.limit,
					periodMs: t.periodMs,
					...t.burst !== void 0 && t.burst > 1 && { burst: t.burst }
				};
				try {
					s$2({
						...i,
						...t.burst !== void 0 && { burst: t.burst }
					});
				} catch (e) {
					throw new g$1(e.message, { status: 400 });
				}
				let a = new Date(t.expiresAt);
				if (!Number.isFinite(a.getTime())) throw new g$1(`rate_created requires expiresAt as a date`, { status: 400 });
				let o = Date.now(), s = o * 1e3, c = new Date(Math.min(a.getTime(), o + 2592e6)), l = n.getRateTat(i.key), u = l$2(i), d = u$3({
					tatUs: l,
					intervalUs: c$4(i),
					toleranceUs: u,
					nowUs: s,
					deadlineUs: c.getTime() * 1e3
				}), f = {
					...i,
					expiresAt: c,
					...r > 0 && { lateWakes: r }
				};
				if (d.status === `deadline_exceeded`) return {
					...e,
					eventType: `rate_failed`,
					eventData: {
						...f,
						reason: `max_wait`,
						acquireAt: new Date(Math.ceil(d.wouldAcquireAtUs / 1e3))
					}
				};
				if (n.setRateTat(i.key, d.tatUs), d.acquireAtUs <= s) {
					let t = l === void 0 ? -1 / 0 : Math.ceil((l - u) / 1e3), n = Math.max(t, Math.min(Math.floor(d.acquireAtUs / 1e3), new Date(e.createdAt).getTime()));
					return {
						...e,
						eventType: `rate_acquired`,
						eventData: {
							...f,
							acquireAt: new Date(n)
						}
					};
				}
				return {
					...e,
					eventData: {
						...f,
						acquireAt: new Date(Math.ceil(d.acquireAtUs / 1e3)),
						...t.creatorMessageId !== void 0 && { creatorMessageId: t.creatorMessageId }
					}
				};
			}
			function ee(e, t, r, i) {
				let a = i.createdSlot;
				if (typeof a != `number` || !Number.isSafeInteger(a) || a < 1) throw new g$1(`rate_acquired requires eventData.createdSlot as a positive integer`, { status: 400 });
				let o = n.getEventAt(e, a);
				if (o?.eventType !== `rate_created` || o.correlationId !== r || o.eventData.acquireAt === void 0) throw new j$1(`Slot ${a} does not hold the rate_created of ${r}`);
				if (n.hasCorrelationEventAfter(e, r, a)) throw new j$1(`${r} was already acquired`);
				let s = new Date(o.eventData.acquireAt), c = s.getTime() - Date.now();
				if (c > 0) throw new R$1(`Cannot acquire ${r} before ${s.toISOString()}`, { retryAfter: Math.ceil(c / 1e3) });
				let l = o.eventData.lateWakes ?? 0, u = a$6({
					acquireAt: s,
					nowMs: Date.now(),
					periodMs: o.eventData.periodMs,
					lateWakes: l,
					expiresAt: new Date(o.eventData.expiresAt)
				});
				if (u === `reserve_again`) return g({
					...t,
					eventType: `rate_created`
				}, o.eventData, Math.min(l + 1, r$3));
				let { creatorMessageId: d, lateWakes: f, ...p } = o.eventData;
				return u === `fail` ? {
					...t,
					eventType: `rate_failed`,
					eventData: {
						...p,
						...l > 0 && { lateWakes: l },
						reason: `max_wait`,
						acquireAt: s
					}
				} : {
					...t,
					eventData: {
						...p,
						createdSlot: a
					}
				};
			}
			function _(e, t) {
				return new g$1(e, {
					status: 422,
					code: t
				});
			}
			function U(e) {
				return {
					...e?.deploymentId !== void 0 && { deploymentId: e.deploymentId },
					...e?.workflowName !== void 0 && { workflowName: e.workflowName }
				};
			}
			function x(e, t, r, i) {
				let a = i(n.getLockState(e, t));
				return n.setLockState(e, a.state, t), n.closeLockCalls(a.closed), r.push(...a.handoffs), a.result;
			}
			function S(e, t, r, i, a) {
				let o = {
					key: i.key,
					concurrency: i.concurrency,
					leaseTtlMs: i.leaseTtlMs
				};
				try {
					f$3({
						...o,
						allowReservedKey: i.allowReservedKey
					});
				} catch (e) {
					throw new g$1(e.message, { status: 400 });
				}
				let s = n.getLockCall(e.runId, r);
				if (s) {
					for (let e of [
						`key`,
						`concurrency`,
						`leaseTtlMs`
					]) if (s[e] !== o[e]) throw _(`Lock call "${r}" was created with another ${e}`, nt$1.REQUEST_MISMATCH);
				} else n.recordLockCall(e.runId, r, o);
				let c = x(o.key, void 0, a, (t) => b$2(t, {
					runId: e.runId,
					correlationId: r,
					concurrency: o.concurrency,
					leaseTtlMs: o.leaseTtlMs,
					wake: U(e),
					...s?.closed && { closed: s.closed }
				}, Date.now())), l = C$2(o, c);
				return {
					...t,
					eventType: l.eventType,
					eventData: {
						...l.eventData,
						...l.eventType === `lock_created` && i.creatorMessageId !== void 0 && { creatorMessageId: i.creatorMessageId }
					}
				};
			}
			function ie(e, t, r, i, a) {
				let o = e.runId, s = n.getLockCall(o, r);
				if (!s) throw _(`Lock call "${r}" has no lock_created in run "${o}"`, nt$1.CALL_UNKNOWN);
				let c = i.createdSlot, l = typeof c == `number` && Number.isSafeInteger(c) && c >= 1 ? n.getEventAt(o, c) : null;
				if (l?.eventType !== `lock_created` || l.correlationId !== r || l.eventData.retryAt === void 0) throw _(`Slot ${String(c)} does not hold the lock_created of ${r}`, nt$1.ACQUIRED_WITHOUT_CREATED);
				let u = {
					key: l.eventData.key,
					concurrency: l.eventData.concurrency,
					leaseTtlMs: l.eventData.leaseTtlMs
				};
				for (let e of [
					`key`,
					`concurrency`,
					`leaseTtlMs`
				]) if (i[e] !== void 0 && i[e] !== u[e]) throw _(`Lock call "${r}" was created with another ${e}`, nt$1.REQUEST_MISMATCH);
				if (n.hasCorrelationEventAfter(o, r, c)) throw new j$1(`${r} was already acquired`, { code: `lock-already-acquired` });
				let d = Date.now(), f = x(s.key, s.tag, a, (t) => b$2(t, {
					runId: o,
					correlationId: r,
					concurrency: u.concurrency,
					leaseTtlMs: u.leaseTtlMs,
					wake: U(e),
					...s.closed && { closed: s.closed }
				}, d));
				if (f.status === `queued`) throw new c0(new R$1(`Lock call "${r}" is still waiting for a slot on its key`, {
					retryAfter: Math.max(1, Math.ceil((f.retryAtMs - d) / 1e3)),
					retryAt: new Date(f.retryAtMs),
					lockHandoffs: [...a]
				}));
				let p = C$2(u, f);
				return {
					...t,
					eventType: p.eventType,
					eventData: {
						...p.eventData,
						createdSlot: c
					}
				};
			}
			function oe(e, t, r, i, a) {
				let o = i.fencingToken;
				if (typeof o != `number` || !Number.isSafeInteger(o) || o < 1) throw new g$1(`lock_released requires eventData.fencingToken as a positive integer`, { status: 400 });
				let s = n.getLockCall(e, r);
				if (!s) throw _(`Lock call "${r}" has no lock_created in run "${e}"`, nt$1.CALL_UNKNOWN);
				let c = x(s.key, s.tag, a, (t) => x$3(t, {
					runId: e,
					correlationId: r,
					...s.closed && { closed: s.closed }
				}, o, Date.now()));
				if (`notHeld` in c) throw _(`Lock call "${r}" does not hold fencing token ${o}`, nt$1.NOT_HELD);
				return {
					...t,
					eventData: {
						fencingToken: o,
						released: c.released,
						leaseExpired: c.leaseExpired
					}
				};
			}
			function se(e, t) {
				let r = Date.now(), i = [];
				for (let t of n.listLockCalls(e)) x(t.key, t.tag, i, (n) => S$2(n, {
					runId: e,
					correlationId: t.correlationId,
					...t.closed && { closed: t.closed }
				}, `reclaimed`, r));
				t.push(...i.filter((t) => t.runId !== e));
			}
			function C(t, r, i, o) {
				let _ = i?.inBand === !0 && i.occurredAt ? new Date(i.occurredAt) : /* @__PURE__ */ new Date(), v;
				if (r.eventType === `run_created` && (!t || t === ``)) v = `wrun_${a0()}`;
				else if (t) v = t;
				else throw Error(`runId is required for non-run_created events`);
				if (r.eventType === `run_created` && t) {
					let e = uf$1(v, `wrun_`);
					if (e) throw new g$1(e, { ...r.eventData.startHook ? {
						status: 400,
						code: "START_HOOK_ADMISSION_REJECTED",
						reason: `expired`
					} : {} });
				}
				let U = r.specVersion ?? 8, x = p(i), C = [], m = r.eventType === `step_completed` || r.eventType === `step_retrying`, E = r.eventType === `run_created` || m ? null : n.getRun(v), D = !1;
				if (r.eventType === `run_started` && !E && r.eventData) {
					let e = r.eventData;
					if (e.deploymentId && e.workflowName && e.input !== void 0) {
						rt$1(Object.entries(e.attributes ?? {}).map(([e, t]) => ({
							key: e,
							value: t
						})), { allowReservedAttributes: e.allowReservedAttributes === !0 });
						let t = l0(v, e, U, _), r = () => {
							n.insertRun(t), u(t), n.appendEvent(function(e, t, n) {
								return {
									eventType: `run_created`,
									runId: e.runId,
									createdAt: n,
									specVersion: e.specVersion,
									eventData: {
										deploymentId: t.deploymentId,
										workflowName: t.workflowName,
										input: t.input,
										executionContext: t.executionContext,
										attributes: t.attributes,
										allowReservedAttributes: t.allowReservedAttributes,
										encryptionPublicKey: t.encryptionPublicKey,
										...e.startHook ? { startHook: e.startHook } : {}
									}
								};
							}(t, e, _));
						};
						e.startHook ? l(v, e.startHook, r) : r(), E = n.getRun(v);
					}
				}
				if (!E && (r.eventType === `run_failed` || r.eventType === `attr_set` || r.eventType === `run_started` || r.eventType === `run_cancelled`)) throw new tt$1(v);
				let O = E?.run ?? null;
				if (O && ac$1(O.specVersion)) throw new st$1(O.specVersion, 11);
				let de = ua(r), et = de && r.eventType === `step_started`, tt = () => et && (O?.specVersion ?? 0) >= 9;
				if (O && eo(O.status)) {
					if (r.eventType === `run_cancelled` && O.status === `cancelled`) {
						let e = n.appendEvent({
							...r,
							runId: v,
							createdAt: _,
							specVersion: U
						});
						return {
							event: dr$1(e, x),
							run: O,
							maxEvents: d$2(O)
						};
					}
					if (r.eventType === `run_started`) throw new P$1(`Workflow run "${v}" is already in terminal state "${O.status}"`);
					if (tr$1(r.eventType)) throw new j$1(`Cannot transition run from terminal state "${O.status}"`);
					if (de) throw new j$1(`Cannot create new entities on run in terminal state "${O.status}"`);
					if (r.eventType === `attr_set`) throw new j$1(`Cannot set attributes on run in terminal state "${O.status}"`);
					if (r.eventType === `rate_acquired`) throw new j$1(`Cannot acquire a rate limit slot on run in terminal state "${O.status}"`);
					if (r.eventType === `lock_acquired`) throw new j$1(`Cannot acquire a lock on run in terminal state "${O.status}"`);
				}
				let M = null;
				if (rr$1(r.eventType) && r.eventType !== `step_created` && r.correlationId) {
					if (!(M = n.getStep(v, r.correlationId)) && !et) throw new g$1(`Step "${r.correlationId}" not found`);
					if (et && M) throw new j$1(`Step "${r.correlationId}" already created`);
					if (M) {
						if (lo$1(M.status)) throw new j$1(`Cannot modify step in terminal state "${M.status}"`);
						if (O && eo(O.status) && (M.status !== `running` || r.eventType === `step_started`)) throw new P$1(`Cannot ${r.eventType === `step_started` ? `start` : `modify non-running`} step on run in terminal state "${O.status}"`);
					}
				}
				let N = null;
				if (ar$1(r.eventType) && r.correlationId) {
					let t = r.correlationId;
					if (r.eventType === `hook_received` && i?.resumeId) {
						let r = function(t, r) {
							let i = e.get(`SELECT hook_id, seq, payload_digest FROM hook_resumes WHERE run_id = ? AND resume_id = ?`, t, r);
							if (!i) return null;
							let a = n.getEventAt(t, Number(i.seq));
							return a ? {
								hookId: i.hook_id,
								payloadDigest: i.payload_digest,
								event: a
							} : null;
						}(v, i.resumeId);
						if (r) {
							if (r.hookId !== t) throw new j$1(`hook_received resumeId "${i.resumeId}" already recorded for a different hook`);
							if (i.resumePayloadDigest && r.payloadDigest && r.payloadDigest !== i.resumePayloadDigest) throw new j$1(`hook_received resumeId "${i.resumeId}" already recorded with a different payload`);
							return { event: dr$1(r.event, x) };
						}
					}
					if (r.eventType === `hook_received` && function(e, t) {
						let r = n.getDisposal(e);
						if (r) {
							if (r.forceClaimedBy) {
								let e = typeof t == `string` ? t : ``, i = e ? n.getTokenOwner(e) : null;
								throw new w$1(e, i?.runId ?? r.forceClaimedBy.runId, i?.hookId ?? r.forceClaimedBy.hookId);
							}
							throw new A$1(e);
						}
					}(t, r.eventData?.token), !(N = n.getHook(t)) || N.runId !== v) throw new A$1(t);
					if (r.eventType === `hook_received`) {
						if (!O) throw new tt$1(v);
						if (eo(O.status)) throw new P$1(`Workflow run "${v}" is already in a terminal state`);
					}
				}
				if (sr$1(r.eventType)) {
					if (r.eventType === `rate_failed`) throw new g$1(`rate_failed is written only by the World`, { status: 400 });
					if ((O?.specVersion ?? 0) < 10) throw new g$1(`${r.eventType} can only be written to a run stamped at spec version 10 or later`, { status: 400 });
					if (i?.inBand !== !0) throw new g$1(`${r.eventType} is written only by the run's orchestrator (in-band)`, { status: 400 });
				}
				if (lr$1(r.eventType)) {
					if (r.eventType === `lock_failed`) throw new g$1(`lock_failed is written only by the World`, { status: 400 });
					if ((O?.specVersion ?? 0) < 11) throw new g$1(`${r.eventType} can only be written to a run stamped at spec version 11 or later`, { status: 400 });
					if (i?.inBand !== !0) throw new g$1(`${r.eventType} is written only by the run's orchestrator (in-band)`, { status: 400 });
				}
				if (r.eventType === `wait_completed` && i?.inBand !== !0 && (O?.specVersion ?? 0) >= 9) throw new g$1(`On a single-orchestrator run, wait_completed is written only by the run's orchestrator. Wake the run instead; its orchestrator completes the wait.`, {
					status: 409,
					code: `wait-completion-in-band-only`
				});
				let F = {
					...r,
					runId: v,
					createdAt: _,
					specVersion: U,
					...r.eventType === `hook_received` && i?.resumeId ? { resumeId: i.resumeId } : {},
					...i?.inBand === !0 && i.consumedThrough !== void 0 ? { consumedThrough: i.consumedThrough } : {}
				};
				if (r.eventType === `run_started` && `eventData` in F && delete F.eventData, F.eventType === `run_created` && F.eventData) {
					let { dynamicWorkflowCode: e, dynamicWorkflowCodeRef: t, ...n } = F.eventData;
					n.startHook &&= i0(n.startHook, v), F = {
						...F,
						eventData: n
					};
				}
				if (et && !tt() && F.eventType === `step_started` && F.eventData) {
					let { input: e, ...t } = F.eventData;
					F = {
						...F,
						eventData: t
					};
				}
				let I, L, B, lt, ut = !1, dt = (e) => {
					let t = n.getRun(v)?.run ?? e, r = {
						...e,
						attributes: t.attributes
					};
					return eo(r.status) && function(e) {
						let t = ce$1(e);
						return t.unsupported && console.warn(`[world-local] Ignoring unrecognized $retention value ${JSON.stringify(t.raw)}; keeping the run's data.`), t.mode === `none`;
					}(r.attributes) && (r = u0(r, /* @__PURE__ */ new Date()), ut = !0), n.updateRun(r), eo(r.status) && o.push(() => function(e) {
						n0.emit(`run:${e}`);
					}(v)), r;
				};
				switch (r.eventType) {
					case `run_created`: {
						let e = r.eventData;
						rt$1(Object.entries(e.attributes ?? {}).map(([e, t]) => ({
							key: e,
							value: t
						})), { allowReservedAttributes: e.allowReservedAttributes === !0 });
						let t = l0(v, e, U, _);
						if (e.startHook) {
							let r, i = l(v, e.startHook, () => {
								n.insertRun(t), u(t), r = n.appendEvent(F);
							});
							if (i.status === `existing`) {
								let e = n.getEventAt(v, 1);
								if (e?.eventType !== `run_created`) throw new g$1(`Workflow run "${v}" has no run_created at its first position`);
								return {
									event: dr$1(e, x),
									run: i.run.run,
									maxEvents: d$2(i.run.run)
								};
							}
							return rn(r, t);
						}
						if (n.runExistsAnyTag(v)) throw new j$1(`Workflow run "${v}" already exists`);
						n.insertRun(t), I = t;
						break;
					}
					case `run_started`:
						if (O.status === `running`) return i?.skipPreload ? {
							run: O,
							maxEvents: d$2(O)
						} : {
							run: O,
							...h(v, { limit: u$2() }, x),
							maxEvents: d$2(O)
						};
						I = dt({
							...O,
							status: `running`,
							output: void 0,
							error: void 0,
							completedAt: void 0,
							startedAt: O.startedAt ?? _,
							updatedAt: _
						});
						break;
					case `run_completed`:
					case `run_failed`:
					case `run_cancelled`: {
						let e = r.eventData;
						I = dt({
							...O,
							status: r.eventType === `run_completed` ? `completed` : r.eventType === `run_failed` ? `failed` : `cancelled`,
							output: r.eventType === `run_completed` ? e?.output : void 0,
							error: r.eventType === `run_failed` ? e?.error : void 0,
							...r.eventType === `run_failed` ? { errorCode: e?.errorCode } : {},
							completedAt: _,
							updatedAt: _
						}), c(v), se(v, C);
						break;
					}
					case `attr_set`: {
						let e = n.getRun(v).run;
						if (rt$1(r.eventData.changes, {
							existingKeys: Object.keys(e.attributes ?? {}),
							allowReservedAttributes: r.eventData.allowReservedAttributes === !0
						}), r.correlationId && r.eventData.writer.type === `workflow` && n.findEvent(v, r.correlationId, `attr_set`)) throw new j$1(`Attribute event "${r.correlationId}" already exists`);
						I = {
							...e,
							attributes: it$1(e.attributes, r.eventData.changes),
							updatedAt: _
						}, n.updateRun(I);
						break;
					}
					case `step_created`: {
						if (n.getStep(v, r.correlationId)) throw new j$1(`Step "${r.correlationId}" already created`);
						let e = r.eventData;
						L = {
							runId: v,
							stepId: r.correlationId,
							stepName: e.stepName,
							status: `pending`,
							input: e.input,
							output: void 0,
							error: void 0,
							attempt: 0,
							startedAt: void 0,
							completedAt: void 0,
							createdAt: _,
							updatedAt: _,
							specVersion: U
						}, n.insertStep(L);
						break;
					}
					case `step_started`:
						if (!M && et) {
							let e = r.eventData;
							M = {
								runId: v,
								stepId: r.correlationId,
								stepName: e.stepName,
								status: `pending`,
								input: e.input,
								output: void 0,
								error: void 0,
								attempt: 0,
								startedAt: void 0,
								completedAt: void 0,
								createdAt: _,
								updatedAt: _,
								specVersion: U
							}, n.insertStep(M), tt() || n.appendEvent({
								eventType: `step_created`,
								runId: v,
								createdAt: _,
								specVersion: U,
								correlationId: r.correlationId,
								eventData: {
									stepName: e.stepName,
									input: e.input
								}
							}), D = !0;
						}
						if (M) {
							if (M.retryAfter && new Date(M.retryAfter).getTime() > Date.now()) throw new R$1(`Cannot start step "${r.correlationId}": retryAfter timestamp has not been reached yet`, { retryAfter: Math.ceil((new Date(M.retryAfter).getTime() - Date.now()) / 1e3) });
							L = {
								...M,
								status: `running`,
								startedAt: M.startedAt ?? _,
								attempt: M.attempt + 1,
								retryAfter: void 0,
								updatedAt: _
							}, n.updateStep(L);
						}
						break;
					case `step_completed`:
						M && (L = {
							...M,
							status: `completed`,
							output: r.eventData.result,
							completedAt: _,
							updatedAt: _
						}, n.updateStep(L));
						break;
					case `step_failed`:
						M && (L = {
							...M,
							status: `failed`,
							error: r.eventData.error,
							completedAt: _,
							updatedAt: _
						}, n.updateStep(L));
						break;
					case `step_retrying`:
						if (M) {
							let e = r.eventData;
							L = {
								...M,
								status: `pending`,
								error: e.error,
								retryAfter: e.retryAfter,
								updatedAt: _
							}, n.updateStep(L);
						}
						break;
					case `hook_created`: {
						let e = w(v, O, r, F, i, _);
						if (e.kind === `conflict`) {
							let t = typeof i?.sinceCursor == `string` ? h(v, { cursor: i.sinceCursor }, x) : void 0;
							return {
								event: dr$1(e.event, x),
								run: void 0,
								step: void 0,
								hook: void 0,
								...t ?? {}
							};
						}
						F = e.event, B = e.hook;
						break;
					}
					case `hook_disposed`:
						if (!n.insertDisposal(r.correlationId, v)) throw new j$1(`Hook "${r.correlationId}" already disposed`);
						N && n.releaseToken(N.token, N.hookId), n.deleteHook(r.correlationId);
						break;
					case `wait_created`:
						if (n.getWait(v, r.correlationId)) throw new j$1(`Wait "${r.correlationId}" already exists`);
						lt = {
							waitId: `${v}-${r.correlationId}`,
							runId: v,
							status: `waiting`,
							resumeAt: r.eventData.resumeAt,
							completedAt: void 0,
							createdAt: _,
							updatedAt: _,
							specVersion: U
						}, n.insertWait(r.correlationId, lt);
						break;
					case `wait_completed`: {
						let e = n.getWait(v, r.correlationId);
						if (!e) throw new g$1(`Wait "${r.correlationId}" not found`);
						if (e.status === `completed`) throw new j$1(`Wait "${r.correlationId}" already completed`);
						lt = {
							...e,
							status: `completed`,
							completedAt: _,
							updatedAt: _
						}, n.updateWait(r.correlationId, lt);
						break;
					}
					case `rate_created`:
						if (n.hasCorrelationEventAfter(v, r.correlationId, 0)) throw new j$1(`Rate limit call "${r.correlationId}" already exists`);
						try {
							n$2(r.eventData.key, r.eventData.allowReservedKey);
						} catch (e) {
							throw new g$1(e.message, { status: 400 });
						}
						F = g(F, r.eventData);
						break;
					case `rate_acquired`:
						F = ee(v, F, r.correlationId, r.eventData);
						break;
					case `lock_created`:
						if (n.hasCorrelationEventAfter(v, r.correlationId, 0)) throw new j$1(`Lock call "${r.correlationId}" already exists`);
						F = S(O, F, r.correlationId, r.eventData, C);
						break;
					case `lock_acquired`:
						F = ie(O, F, r.correlationId, r.eventData, C);
						break;
					case `lock_released`: F = oe(v, F, r.correlationId, r.eventData, C);
				}
				let en = n.appendEvent(F);
				r.eventType === `hook_received` && i?.resumeId && e.run(`INSERT INTO hook_resumes (run_id, resume_id, hook_id, seq, payload_digest)
         VALUES (?, ?, ?, ?, ?)`, v, i.resumeId, r.correlationId, Number(en.eventId.slice(5)), i.resumePayloadDigest ?? null);
				let tn = !ut && L !== void 0 && (r.eventType === `step_completed` || r.eventType === `step_failed` || r.eventType === `step_retrying`) && l1(function() {
					if (O) return O;
					let e = n.getRunStatus(v);
					if (e && eo(e)) return n.getRun(v)?.run;
				}()), nn = en;
				if (ut) u1(e, v), o.push(() => e.checkpoint());
				else if (tn && L) {
					let t = Number(en.eventId.slice(5));
					(function(e, t, n, r) {
						let i = e.get(`SELECT doc FROM steps WHERE run_id = ? AND step_id = ?`, t, n);
						if (i) {
							let r = W(i.doc);
							r.output = void 0, r.error = void 0, e.run(`UPDATE steps SET doc = ? WHERE run_id = ? AND step_id = ?`, y(r), t, n);
						}
						let a = e.get(`SELECT doc FROM events WHERE run_id = ? AND seq = ?`, t, r);
						if (!a) return;
						let o = ng(e, t);
						if (o && r > o.seq) {
							let n = new dh();
							for (let i of e.all(`SELECT event_type, ${sh} AS bytes
       FROM events WHERE run_id = ? AND seq > ? AND seq <= ?`, t, o.seq, r)) n.add(i.event_type, i.bytes);
							tg(e, t, {
								seq: r,
								byEntity: d1(o.byEntity, n.byEntity)
							});
						}
						t0(e, t, r, a.doc);
					})(e, v, L.stepId, t), o.push(() => e.checkpoint()), L = n.getStep(v, L.stepId) ?? L, nn = n.getEventAt(v, t) ?? en;
				}
				return rn(nn, I, {
					step: L,
					hook: B,
					wait: lt,
					stepCreatedLazily: D
				});
				function rn(e, t, n = {}) {
					let a;
					r.eventType === `run_started` && t && !i?.skipPreload && (a = h(v, { limit: u$2() }, x)), typeof i?.sinceCursor == `string` && (a = h(v, { cursor: i.sinceCursor }, x));
					let o = {
						event: dr$1(e, x),
						run: t,
						step: n.step,
						hook: n.hook,
						wait: n.wait,
						...n.stepCreatedLazily ? { stepCreated: !0 } : {},
						...t ? { maxEvents: d$2(t) } : {},
						...C.length > 0 && { lockHandoffs: C }
					};
					return a ? {
						...o,
						...a
					} : o;
				}
			}
			function w(e, t, r, a, s, c) {
				let l = r.correlationId, u = r.eventData, d = a.specVersion;
				if (!t) throw new tt$1(e);
				if (n.getDisposal(l) || n.findEvent(e, l, `hook_created`)) throw new j$1(`Hook "${l}" already created`);
				let f, p = n.getTokenOwner(u.token);
				if (p) {
					if (p.runId === e && p.hookId === l) throw new j$1(`Hook "${l}" already created`);
					if (i(p)) o(u.token, p);
					else {
						let t = (t) => ({
							kind: `conflict`,
							event: n.appendEvent({
								eventType: `hook_conflict`,
								correlationId: l,
								eventData: {
									token: u.token,
									conflictingRunId: p.runId,
									...t !== void 0 && { forceRefusedReason: t }
								},
								runId: e,
								createdAt: c,
								specVersion: d
							})
						});
						if (u.force !== !0) return t();
						let r = n.getRunAnyTag(p.runId), i = r !== null && !eo(r.run.status);
						if (i && (r.run.specVersion ?? 1) < 8) return t(`victim-spec-version`);
						f = {
							runId: p.runId,
							hookId: p.hookId,
							...i && {
								workflowName: r.run.workflowName,
								deploymentId: r.run.deploymentId,
								runSpecVersion: r.run.specVersion
							}
						}, n.insertDisposal(p.hookId, p.runId, {
							runId: e,
							hookId: l
						}), i && n.appendEvent({
							eventType: `hook_disposed`,
							correlationId: p.hookId,
							eventData: {
								token: u.token,
								forceClaimedBy: {
									runId: e,
									hookId: l
								}
							},
							runId: p.runId,
							createdAt: /* @__PURE__ */ new Date(),
							specVersion: r.run.specVersion
						}), n.deleteHook(p.hookId);
					}
				}
				let T = f ? {
					...a,
					eventData: {
						...a.eventData,
						forceClaimedFrom: f
					}
				} : a, h = {
					runId: e,
					hookId: l,
					token: u.token,
					metadata: u.metadata,
					ownerId: `local-owner`,
					projectId: `local-project`,
					environment: `local`,
					createdAt: c,
					specVersion: d,
					isWebhook: u.isWebhook ?? !1,
					isSystem: u.isSystem ?? !1,
					tokenRetentionUntil: u.tokenRetentionUntil,
					...f && { claimedFrom: f }
				};
				return n.setTokenOwner(u.token, l, e, u.tokenRetentionUntil), n.upsertHook(h), {
					kind: `created`,
					event: T,
					hook: h
				};
			}
			async function m(t, i, a) {
				{
					if (i.eventType === `hook_created` && i.eventData.tokenRetentionUntil !== void 0 && new Date(i.eventData.tokenRetentionUntil).getTime() > Date.now() + r) throw new g$1(`Hook minimum retention cannot exceed ${r / 864e5} days in the Local World.`, { status: 400 });
					if (i.eventType === `hook_created` && t && un$1(t, i.correlationId)) throw new g$1(`Hook id "${i.correlationId}" is the start Hook of workflow run "${t}" and is created by its admission`, { status: 400 });
					let e = i.eventType === `run_created` || i.eventType === `run_started` ? i.eventData?.startHook?.tokenRetentionUntil : void 0;
					if (e !== void 0 && new Date(e).getTime() > Date.now() + r) throw s0(`Hook minimum retention cannot exceed ${r / 864e5} days in the Local World.`, `invalid`);
					t != null && t !== `` && Y(`runId`, t), `correlationId` in i && typeof i.correlationId == `string` && Y(`correlationId`, i.correlationId);
				}
				let o = a?.inBand === !0 && !!t && i.eventType !== `run_created`;
				if (o) {
					let e = a.expectedSeqInBand;
					if (e === void 0 || !Number.isSafeInteger(e) || e < 0) throw new g$1(`An in-band write to run ${t} must carry a nonnegative integer expectedSeqInBand`, { status: 400 });
				}
				let s = [], c = await e.transactAsync(() => {
					try {
						if (o) {
							let e = n.getRun(t)?.seqInBand ?? 1;
							if (e !== a.expectedSeqInBand) throw new at$1(`In-band write on run ${t} expected seqInBand ${a.expectedSeqInBand}, but the run is at ${e}. Another orchestrator wrote in-band events this one has not seen; stop writing and redeliver.`, {
								seqInBand: e,
								seq: n.topSeq(t)
							});
						}
						let e = o ? n.topSeq(t) : 0, r = C(t, i, a, s), c = r;
						if (o) {
							let i = +(n.topSeq(t) > e);
							i > 0 && n.advanceInBand(t), c = {
								...r,
								allocated: i
							};
						}
						return D(c, a);
					} catch (e) {
						if (e instanceof c0) return new tu(e.refusal);
						throw e;
					}
				});
				for (let e of s) e();
				return c;
			}
			function D(e, t) {
				if (t?.eventCount === void 0 || typeof t.sinceCursor == `string` || !e.event) return e;
				let r = Number(e.event.eventId.slice(5)), i = t.eventCount;
				if (!Number.isFinite(r) || i < 1 || r <= i + 1) return e;
				let a = p(t), o = n.eventsBetween(e.event.runId, i, r).map((e) => dr$1(e, a));
				return {
					...e,
					events: o,
					cursor: null,
					hasMore: o.length < r - i - 1
				};
			}
			return {
				async create(e, t, n) {
					return m(e, t, n);
				},
				async get(e, t, r) {
					Y(`runId`, e), Y(`eventId`, t);
					let i = n.getEvent(e, t);
					if (!i) throw Error(`Event ${t} in run ${e} not found`);
					return dr$1(i, r?.resolveData ?? `all`);
				},
				async list(e) {
					Y(`runId`, e.runId);
					let t = e.resolveData ?? `all`, r = n.getRunAnyTag(e.runId), i = {
						seq: r?.seq ?? 0,
						seqInBand: r?.seqInBand ?? 1
					}, a = n.listEvents(e.runId, {
						cursor: e.pagination?.cursor,
						limit: e.pagination?.limit ?? u$2(),
						sortOrder: e.pagination?.sortOrder ?? `asc`,
						maxBytes: 8388608
					});
					return {
						...a,
						data: t === `all` ? a.data : a.data.map((e) => dr$1(e, t)),
						snapshot: i,
						...r ? { maxEvents: d$2(r.run) } : {}
					};
				},
				async listByCorrelationId(e) {
					Y(`runId`, e.runId), Y(`correlationId`, e.correlationId);
					let t = e.resolveData ?? `all`, r = n.listEvents(e.runId, {
						correlationId: e.correlationId,
						cursor: e.pagination?.cursor,
						limit: e.pagination?.limit,
						sortOrder: e.pagination?.sortOrder ?? `asc`,
						maxBytes: 8388608
					});
					return {
						...r,
						data: t === `all` ? r.data : r.data.map((e) => dr$1(e, t))
					};
				},
				clearCache() {}
			};
		}(n, t), c = function(e, t) {
			let n = new lg(e, t);
			function r(e) {
				if (n.getDisposal(e.hookId)) return !1;
				if (e.tokenRetentionUntil && new Date(e.tokenRetentionUntil).getTime() > Date.now()) return !0;
				let t = n.getRunAnyTag(e.runId);
				return t !== null && !eo(t.run.status);
			}
			let i = (e) => ({
				...e,
				isWebhook: e.isWebhook ?? !0
			});
			return {
				get: async function(t, a) {
					Y(`hookId`, t);
					let o = e.snapshot(() => {
						let e = n.getHook(t);
						return e && r(e) ? e : null;
					});
					if (!o) throw new A$1(t);
					return tv(i(o), a?.resolveData || `all`);
				},
				getByToken: async function(t) {
					let a = e.snapshot(() => {
						let e = n.getTokenOwner(t), i = e ? n.getHook(e.hookId) : null;
						return i && i.token === t && r(i) ? i : null;
					});
					if (!a) throw new A$1(t);
					return i(a);
				},
				list: async function(t) {
					let n = t.resolveData || `all`, i = t.pagination?.sortOrder ?? `asc`, a = Math.max(1, t.pagination?.limit ?? 20), o = [], s = [];
					t.runId && (o.push(`run_id = ?`), s.push(t.runId));
					let c = r_(t.pagination?.cursor, i, `created_at`, `hook_id`);
					c && (o.push(c.sql), s.push(...c.params));
					let l = i === `asc` ? `ASC` : `DESC`, u = [], d = !1;
					e.snapshot(() => {
						let t = 0, n = Math.max(a + 1, 100);
						for (;;) {
							let i = e.all(`SELECT doc FROM hooks ${o.length ? `WHERE ${o.join(` AND `)}` : ``}
           ORDER BY created_at ${l}, hook_id ${l} LIMIT ? OFFSET ?`, ...s, n, t);
							t += i.length;
							for (let e of i) {
								let t = W(e.doc);
								if (r(t)) {
									if (u.length === a) {
										d = !0;
										break;
									}
									u.push(t);
								}
							}
							if (d || i.length < n) break;
						}
					});
					let f = u.at(-1);
					return {
						data: u.map((e) => tv(e, n)),
						cursor: f ? t_(f.createdAt, f.hookId) : null,
						hasMore: d
					};
				}
			};
		}(n, t), l = function(e) {
			return {
				async save(t, n, r) {
					Y(`runId`, t), e.run(`INSERT INTO snapshots (run_id, envelope) VALUES (?, ?)
         ON CONFLICT (run_id) DO UPDATE SET envelope = excluded.envelope`, t, af$1(r, n));
				},
				async load(t) {
					Y(`runId`, t);
					let n = e.get(`SELECT envelope FROM snapshots WHERE run_id = ?`, t);
					return n ? of$1(new Uint8Array(n.envelope)) : null;
				},
				async delete(t) {
					Y(`runId`, t), e.run(`DELETE FROM snapshots WHERE run_id = ?`, t);
				}
			};
		}(n), p = function(e, t, n) {
			let r = (t) => {
				let n = e.get(`SELECT workflow_name, created_at, json_extract(doc, '$.deploymentId') AS deployment_id
       FROM runs WHERE run_id = ?`, t);
				return n ? {
					runId: t,
					workflowName: n.workflow_name,
					deploymentId: $(n.deployment_id) ?? ``,
					createdAt: new Date(Number(n.created_at))
				} : null;
			}, i = (t, n) => {
				let r = [...new Set(n.filter((e) => e.event_type.startsWith(`step_`)).map((e) => e.correlation_id).filter((e) => e !== null))], i = /* @__PURE__ */ new Map();
				if (r.length === 0) return i;
				for (let n of e.all(`SELECT step_id, json_extract(doc, '$.stepName') AS step_name FROM steps
       WHERE run_id = ? AND step_id IN (${r.map(() => `?`).join(`, `)})`, t, ...r)) {
					let e = $(n.step_name);
					e !== void 0 && i.set(n.step_id, e);
				}
				return i;
			}, a = (e, t) => {
				let n = i(e.runId, t);
				return t.map((t) => ({
					runId: e.runId,
					eventId: $(t.event_id) ?? ef$1(Number(t.seq)),
					eventType: t.event_type,
					correlationId: t.correlation_id ?? void 0,
					stepName: t.correlation_id !== null && n.get(t.correlation_id) || $(t.step_name),
					workflowName: e.workflowName,
					deploymentId: e.deploymentId,
					specVersion: u_(t.spec_version),
					runCreatedAt: e.createdAt,
					createdAt: Q(t.created_at) ?? e.createdAt,
					resumeAt: Q(t.resume_at),
					retryAfter: Q(t.retry_after),
					errorCode: $(t.error_code),
					...t.event_type === `hook_created` ? {
						isWebhook: d_(t.is_webhook) ?? !1,
						isSystem: d_(t.is_system) ?? !1
					} : {}
				}));
			}, o = (t, n) => e.snapshot(() => {
				let i = r(t);
				if (!i) return {
					data: [],
					cursor: null,
					hasMore: !1
				};
				let o = n.correlationId === void 0 ? `events` : ag, s = [`run_id = ?`], c = [t];
				n.correlationId !== void 0 && (s.push(`correlation_id = ?`), c.push(n.correlationId)), n.eventType !== void 0 && (s.push(`event_type = ?`), c.push(n.eventType));
				let l = e_(n.cursor);
				l !== null && (s.push(n.sortOrder === `asc` ? `seq > ?` : `seq < ?`), c.push(l));
				let u = t1(e.all(`SELECT ${s1(`events`)} FROM ${o}
         WHERE ${s.join(` AND `)}
         ORDER BY seq ${n.sortOrder === `asc` ? `ASC` : `DESC`} LIMIT ?`, ...c, n.limit + 1), n.limit, () => ``), d = a(i, u.data), f = d.at(-1);
				return {
					data: d,
					cursor: f ? dg(f.eventId) : null,
					hasMore: u.hasMore
				};
			}), s = (t, n, r) => e.get(`SELECT event_type, ${Z(`doc`, `$.createdAt`)} AS created_at
       FROM ${ag}
       WHERE run_id = ? AND correlation_id = ?
         AND event_type IN (${r.map(() => `?`).join(`, `)})
       ORDER BY seq DESC LIMIT 1`, t, n, ...r), c = (e) => {
				let t = s(e.runId, e.hookId, [`hook_received`, `hook_disposed`]), n = t ? Q(t.created_at) : null;
				if (!t || !n) return e;
				if (t.event_type === `hook_disposed`) {
					let t = s(e.runId, e.hookId, [`hook_received`]), r = t ? Q(t.created_at) : null;
					return {
						...e,
						status: `disposed`,
						disposedAt: n,
						updatedAt: n,
						...r ? { receivedAt: r } : {}
					};
				}
				return {
					...e,
					status: `received`,
					receivedAt: n,
					updatedAt: n
				};
			}, l = !1, d = () => {
				if (l) return !0;
				try {
					e.run(l_), l = !0;
				} catch {
					return !1;
				}
				return !0;
			}, f = (t) => {
				let n = [];
				for (let r of e.all(`SELECT hook_id FROM hooks WHERE run_id = ?`, t)) {
					let e = h(t, r.hook_id);
					e && n.push(e);
				}
				return n;
			}, p = (e, t) => {
				if (!t) return null;
				let n = /* @__PURE__ */ new Map();
				return c1(n, e, t), n.values().next().value ?? null;
			}, T = (t) => p(t, e.get(`SELECT ${s1(`events`)} FROM events
         WHERE run_id = ? ORDER BY seq LIMIT 1`, t) ?? void 0), h = (t, n) => {
				let r = T(t);
				return r?.hookId === n ? r : p(t, e.get(`SELECT ${s1(`events`)} FROM events INDEXED BY events_by_correlation
         WHERE run_id = ? AND correlation_id = ?
           AND event_type IN ('hook_created', 'hook_conflict')
         ORDER BY seq LIMIT 1`, t, n) ?? void 0);
			}, ee = (t, n, r, i) => {
				let a = n === `asc` ? `ASC` : `DESC`, o = n === `asc` ? `>` : `<`, s = n_(r), c = ``, l = [];
				s && (s.id === null ? (c = `AND ${s_} ${o} ?`, l.push(e1(s.timeMs))) : (c = `AND (${s_} ${o} ? OR (${s_} = ? AND correlation_id ${o} ?))`, l.push(e1(s.timeMs), e1(s.timeMs), s.id)));
				let u = e.all(`SELECT ${s1(`e`)} FROM events AS e INDEXED BY ${c_}
       WHERE e.run_id = ? AND e.event_type IN ('hook_created', 'hook_conflict')
         AND e.seq = (
           SELECT MIN(f.seq) FROM events AS f INDEXED BY events_by_correlation
           WHERE f.run_id = e.run_id AND f.correlation_id = e.correlation_id
             AND f.event_type IN ('hook_created', 'hook_conflict')
         ) ${c}
       ORDER BY ${s_} ${a}, correlation_id ${a} LIMIT ?`, t, ...l, i), d = /* @__PURE__ */ new Map();
				for (let e of u) c1(d, t, e);
				let f = [...d.values()], p = n === `asc` ? 1 : -1, h = (e, t) => p * (e.createdAt.getTime() - t.createdAt.getTime() || (e.hookId < t.hookId ? -1 : +(e.hookId > t.hookId))), g = T(t);
				return g && !d.has(g.hookId) && (!s || p * (g.createdAt.getTime() - s.timeMs) > 0 || s.id !== null && g.createdAt.getTime() === s.timeMs && p * (g.hookId < s.id ? -1 : +(g.hookId > s.id)) > 0) && (f.push(g), f.sort(h)), f.slice(0, i);
			}, _ = (t) => {
				let n = e.get(`SELECT run_id FROM hooks WHERE hook_id = ?`, t);
				if (n) return n.run_id;
				let r = e.get(`SELECT run_id FROM hook_disposals WHERE hook_id = ?`, t);
				if (r) return r.run_id;
				if (t.startsWith(`hook_`)) {
					let n = `wrun_${t.slice(5)}`;
					if (e.get(`SELECT 1 AS one FROM runs WHERE run_id = ? AND json_extract(doc, '$.startHook.token') IS NOT NULL`, n)) return n;
				}
				return e.get(`SELECT run_id FROM events WHERE correlation_id = ? AND event_type IN ('hook_created', 'hook_conflict') LIMIT 1`, t)?.run_id ?? null;
			}, te = (t) => {
				let n = e.all(`SELECT ${s1(`events`)} FROM events
       WHERE run_id = ? AND event_type IN ('wait_created', 'wait_completed')
       ORDER BY seq`, t), r = /* @__PURE__ */ new Map();
				for (let e of n) {
					let n = Q(e.created_at), i = e.correlation_id;
					if (!n || i === null) continue;
					let a = r.get(i);
					if (e.event_type === `wait_created`) {
						if (a) continue;
						r.set(i, {
							runId: t,
							waitId: i,
							status: `waiting`,
							resumeAt: Q(e.resume_at),
							createdAt: n,
							updatedAt: n
						});
					} else a && a.status === `waiting` && (a.status = `completed`, a.completedAt = n, a.updatedAt = n);
				}
				return [...r.values()];
			};
			return {
				runs: {
					async get(n) {
						Y(`runId`, n);
						let r = e.get(`SELECT ${r1} FROM runs WHERE run_id = ? AND ${og(`tag`, t)}`, n, ...sg(t));
						if (!r) throw new tt$1(n);
						return i1(r);
					},
					async list(t = {}) {
						let n = `analytics.runs.list`, r = o_(n, t.startTime, t.endTime), i = a_(n, t.pagination, 100), a = t.pagination?.sortOrder ?? `desc`, o = [], s = [];
						if (t.workflowName !== void 0 && (o.push(`workflow_name = ?`), s.push(t.workflowName)), t.status !== void 0 && (o.push(`status = ?`), s.push(t.status)), r) {
							let e = Z(`doc`, `$.completedAt`);
							o.push(`created_at <= ? AND (${e} IS NULL OR ${e} >= ?)`), s.push(r.end, e1(r.start));
						}
						if (t.attributes && Object.keys(t.attributes).length > 0) {
							{
								let e = n, r = t.attributes, i = Object.entries(r);
								if (i.length > 8) throw X(e, `attributes`, `may filter by at most 8 pairs (received ${i.length})`);
								for (let [t, n] of i) {
									if (!ot$1.safeParse(t).success) throw X(e, `attributes`, `key must be 1 to 256 characters, received ${t.length} in ${JSON.stringify(t)}`);
									if (!st$2.safeParse(n).success) throw X(e, `attributes`, `value for ${JSON.stringify(t)} must be at most 256 UTF-8 bytes`);
								}
							}
							for (let [e, n] of Object.entries(t.attributes)) o.push(`EXISTS (SELECT 1 FROM json_each(runs.doc, '$.attributes') AS attr
                WHERE attr.key = ? AND attr.type = 'text' AND attr.value = ?)`), s.push(e, n);
						}
						let c = r_(t.pagination?.cursor, a, `created_at`, `run_id`);
						c && (o.push(c.sql), s.push(...c.params));
						let l = a === `asc` ? `ASC` : `DESC`, u = `ORDER BY created_at ${l}, run_id ${l}`;
						return t1(e.all(`SELECT ${r1} FROM runs WHERE run_id IN (
             SELECT run_id FROM runs ${o.length ? `WHERE ${o.join(` AND `)}` : ``}
             ${u} LIMIT ?)
           ${u}`, ...s, i + 1).map(i1), i, (e) => t_(e.createdAt, e.runId));
					}
				},
				attributes: { async list(t = {}) {
					let n = `analytics.attributes.list`, r = o_(n, t.startTime, t.endTime), i = a_(n, t.pagination, 100), a = t.pagination?.sortOrder ?? `asc`, o = Z(`r.doc`, `$.updatedAt`), s = [`attr.type = 'text'`], c = [];
					if (t.workflowName !== void 0 && (s.push(`r.workflow_name = ?`), c.push(t.workflowName)), r) {
						let e = Z(`r.doc`, `$.completedAt`);
						s.push(`r.created_at <= ? AND (${e} IS NULL OR ${e} >= ?)`), c.push(r.end, e1(r.start));
					}
					t.pagination?.cursor && (s.push(a === `asc` ? `attr.key > ?` : `attr.key < ?`), c.push(t.pagination.cursor));
					let l = a === `asc` ? `ASC` : `DESC`;
					return t1(e.all(`SELECT attr.key AS key, COUNT(*) AS run_count,
             MIN(r.created_at) AS first_seen, MAX(${o}) AS last_seen
           FROM runs AS r, json_each(r.doc, '$.attributes') AS attr
           ${s.length ? `WHERE ${s.join(` AND `)}` : ``}
           GROUP BY attr.key ORDER BY attr.key ${l} LIMIT ?`, ...c, i + 1).map((e) => {
						let t = new Date(Number(e.first_seen));
						return {
							key: e.key,
							runCount: Number(e.run_count),
							firstSeenAt: t,
							lastSeenAt: Q(e.last_seen) ?? t
						};
					}), i, (e) => e.key);
				} },
				steps: {
					async get(t, n) {
						Y(`runId`, t), Y(`stepId`, n);
						let r = e.get(`SELECT ${a1} FROM steps WHERE run_id = ? AND step_id = ?`, t, n);
						if (!r) throw i_(`Step ${n} in run ${t} not found`);
						return o1(r);
					},
					async list(t) {
						Y(`runId`, t.runId);
						let n = a_(`analytics.steps.list`, t.pagination, 1e3), r = t.pagination?.sortOrder ?? `desc`, i = [`run_id = ?`], a = [t.runId], o = r_(t.pagination?.cursor, r, `created_at`, `step_id`);
						o && (i.push(o.sql), a.push(...o.params));
						let s = r === `asc` ? `ASC` : `DESC`, c = `ORDER BY created_at ${s}, step_id ${s}`;
						return t1(e.all(`SELECT ${a1} FROM steps WHERE run_id = ? AND step_id IN (
             SELECT step_id FROM steps WHERE ${i.join(` AND `)}
             ${c} LIMIT ?)
           ${c}`, t.runId, ...a, n + 1).map(o1), n, (e) => t_(e.createdAt, e.stepId));
					}
				},
				events: {
					async get(t, n) {
						Y(`runId`, t), Y(`eventId`, n);
						let i = X$2(n), o = e.snapshot(() => {
							let n = r(t);
							if (!n || i === null) return null;
							let o = e.all(`SELECT ${s1(`events`)} FROM events WHERE run_id = ? AND seq = ?`, t, i);
							return a(n, o)[0] ?? null;
						});
						if (!o) throw i_(`Event ${n} in run ${t} not found`);
						return o;
					},
					async getMany(t, n) {
						let i = `analytics.events.getMany`;
						Y(`runId`, t);
						let o = [...new Set(n)];
						if (o.length === 0) throw X(i, `eventIds`, `must contain at least one id`);
						if (o.length > 100) throw X(i, `eventIds`, `must contain at most 100 unique ids (received ${o.length})`);
						for (let e of o) Y(`eventId`, e);
						let s = o.map((e) => X$2(e)).filter((e) => e !== null);
						return s.length === 0 ? [] : e.snapshot(() => {
							let n = r(t);
							if (!n) return [];
							let i = e.all(`SELECT ${s1(`events`)} FROM events
             WHERE run_id = ? AND seq IN (${s.map(() => `?`).join(`, `)})
             ORDER BY seq`, t, ...s);
							return a(n, i);
						});
					},
					async list(e) {
						return Y(`runId`, e.runId), e.correlationId !== void 0 && Y(`correlationId`, e.correlationId), o(e.runId, {
							correlationId: e.correlationId,
							eventType: e.eventType,
							cursor: e.pagination?.cursor,
							sortOrder: e.pagination?.sortOrder ?? `asc`,
							limit: a_(`analytics.events.list`, e.pagination, 1e3)
						});
					},
					async listByCorrelationId(e) {
						return Y(`runId`, e.runId), Y(`correlationId`, e.correlationId), o(e.runId, {
							correlationId: e.correlationId,
							cursor: e.pagination?.cursor,
							sortOrder: e.pagination?.sortOrder ?? `asc`,
							limit: a_(`analytics.events.listByCorrelationId`, e.pagination, 1e3)
						});
					}
				},
				hooks: {
					async get(t, n) {
						Y(`hookId`, t), n?.runId !== void 0 && Y(`runId`, n.runId);
						let r = e.snapshot(() => {
							let e = n?.runId ?? _(t);
							if (e === null) return null;
							let r = h(e, t);
							return r ? c(r) : null;
						});
						if (!r) throw new A$1(t);
						return r;
					},
					async list(t) {
						Y(`runId`, t.runId);
						let n = a_(`analytics.hooks.list`, t.pagination, 100), r = t.pagination?.sortOrder ?? `asc`;
						return d() ? e.snapshot(() => {
							let e = t1(ee(t.runId, r, t.pagination?.cursor, n + 1), n, (e) => t_(e.createdAt, e.hookId));
							return {
								...e,
								data: e.data.map(c)
							};
						}) : e.snapshot(() => {
							let e = n1(f(t.runId), (e) => e.hookId, t.pagination, n);
							return {
								...e,
								data: e.data.map(c)
							};
						});
					}
				},
				waits: {
					async get(t, n) {
						Y(`runId`, t), Y(`waitId`, n);
						let r = e.snapshot(() => te(t)).find((e) => e.waitId === n);
						if (!r) throw i_(`Wait ${n} in run ${t} not found`);
						return r;
					},
					async list(t) {
						Y(`runId`, t.runId);
						let n = a_(`analytics.waits.list`, t.pagination, 1e3), r = e.snapshot(() => te(t.runId));
						return t.status !== void 0 && (r = r.filter((e) => e.status === t.status)), n1(r, (e) => e.waitId, t.pagination, n);
					}
				},
				usage: n
			};
		}(n, t, J(`world.analytics.usage`, dv(n, t)));
		return {
			runs: J(`world.runs`, r),
			steps: J(`world.steps`, i),
			events: J(`world.events`, o),
			hooks: J(`world.hooks`, c),
			experimental_snapshots: J(`world.experimental_snapshots`, l),
			analytics: {
				runs: J(`world.analytics.runs`, p.runs),
				attributes: J(`world.analytics.attributes`, p.attributes),
				steps: J(`world.analytics.steps`, p.steps),
				events: J(`world.analytics.events`, p.events),
				hooks: J(`world.analytics.hooks`, p.hooks),
				waits: J(`world.analytics.waits`, p.waits),
				usage: p.usage
			},
			clearCache: () => {}
		};
	}(n.dataDir, r), { clearCache: ee, ..._ } = function(e, t) {
		let n = nu(e), r = /* @__PURE__ */ new Map();
		function i(e, t) {
			let n = (r.get(e) ?? Promise.resolve()).catch(() => void 0).then(t);
			r.set(e, n);
			let i = () => {
				r.get(e) === n && r.delete(e);
			};
			return n.then(i, i), n;
		}
		function a(e) {
			let t = n.get(`SELECT idx, eof FROM stream_chunks WHERE name = ? ORDER BY idx DESC LIMIT 1`, e);
			return t ? {
				idx: Number(t.idx),
				eof: Number(t.eof) === 1
			} : void 0;
		}
		async function o(e, r, i, o) {
			await n.transactAsync(() => {
				let s = a(r);
				if (s?.eof) return !1;
				if (!s && function(e) {
					let t = n.get(`SELECT doc FROM runs WHERE run_id = ?`, e);
					return t !== void 0 && l1(W(t.doc));
				}(e)) return n.run(`INSERT INTO stream_chunks (name, idx, run_id, tag, data, eof) VALUES (?, 0, ?, ?, NULL, 1)`, r, e, t ?? null), !0;
				let c = s?.idx ?? 0;
				for (let a of i) c++, n.run(`INSERT INTO stream_chunks (name, idx, run_id, tag, data, eof) VALUES (?, ?, ?, ?, ?, 0)`, r, c, e, t ?? null, a);
				return o && (c++, n.run(`INSERT INTO stream_chunks (name, idx, run_id, tag, data, eof) VALUES (?, ?, ?, ?, NULL, 1)`, r, c, e, t ?? null)), !0;
			}) && ey.emitter.emit(ty(n, r));
		}
		function s(e, t, r) {
			return n.all(`SELECT idx, data, eof FROM stream_chunks WHERE name = ? AND idx > ? ORDER BY idx${r === void 0 ? `` : ` LIMIT ?`}`, e, t, ...r === void 0 ? [] : [r]).map((e) => ({
				idx: Number(e.idx),
				data: e.data ? new Uint8Array(e.data) : null,
				eof: Number(e.eof)
			}));
		}
		function c(e) {
			let t = a(e);
			return t ? {
				count: Math.max(0, t.eof ? t.idx - 1 : t.idx),
				done: t.eof
			} : {
				count: 0,
				done: !1
			};
		}
		return {
			clearCache() {},
			streams: {
				async write(e, t, n) {
					let r = ny(n);
					await i(t, async () => {
						await o(await e, t, [r], !1);
					});
				},
				async writeMulti(e, t, n) {
					if (n.length === 0) return;
					let r = n.map(ny);
					await i(t, async () => {
						await o(await e, t, r, !1);
					});
				},
				async close(e, t) {
					await i(t, async () => {
						let n = await e;
						c(t).done || await o(n, t, [], !0);
					});
				},
				async list(e) {
					return n.all(`SELECT DISTINCT name FROM stream_chunks WHERE run_id = ? ORDER BY name`, e).map((e) => e.name);
				},
				async getChunks(e, t, n) {
					let r = n?.limit ?? 100, i = 0;
					if (n?.cursor) try {
						i = JSON.parse(Buffer.from(n.cursor, `base64`).toString(`utf-8`)).i;
					} catch {
						i = 0;
					}
					let a = s(t, i, r + 1), o = [], l = !1, u = !1;
					for (let e of a) {
						if (e.eof) {
							l = !0;
							break;
						}
						if (o.length === r) {
							u = !0;
							break;
						}
						o.push({
							index: e.idx - 1,
							data: e.data ?? /* @__PURE__ */ new Uint8Array()
						});
					}
					return !l && !u && (l = c(t).done), {
						data: o,
						cursor: u ? Buffer.from(JSON.stringify({ i: i + o.length })).toString(`base64`) : null,
						hasMore: u,
						done: l
					};
				},
				async getInfo(e, t) {
					let { count: n, done: r } = c(t);
					return {
						tailIndex: n - 1,
						done: r
					};
				},
				async get(e, t, r = 0) {
					let i = r, o = !1, l = 0, u = null, d = null, f = ty(n, t), p = () => u?.(), T = () => {
						u = null, ey.emitter.off(f, p), d &&= (clearInterval(d), null);
					}, h = (e) => {
						let n = () => {
							o = !0;
							try {
								e.close();
							} catch {}
						};
						try {
							let r = !1;
							for (;;) {
								let a = s(t, i, 16);
								l = 0;
								for (let t of a) {
									if (i = t.idx, t.eof) return n(), !0;
									t.data && t.data.byteLength > 0 && (e.enqueue(t.data), r = !0);
								}
								if (r) return !0;
								if (a.length < 16) break;
							}
							let o = a(t);
							return o?.eof && o.idx <= i ? (n(), !0) : !1;
						} catch (t) {
							return ++l < 50 ? !1 : (o = !0, e.error(t), !0);
						}
					};
					return new ReadableStream({
						start() {
							r < 0 && (i = Math.max(0, c(t).count + r));
						},
						async pull(e) {
							o || h(e) || await new Promise((t) => {
								u = () => {
									(o || h(e)) && (T(), t());
								}, ey.emitter.on(f, p), d = setInterval(p, 100);
							});
						},
						cancel() {
							o = !0, u?.(), T();
						}
					});
				}
			}
		};
	}(n.dataDir, r), U = function(e) {
		if (e.recoverActiveRuns !== void 0) return e.recoverActiveRuns;
		let t = process.env.WORKFLOW_LOCAL_RECOVER_ACTIVE_RUNS?.toLowerCase();
		return t !== `0` && t !== `false`;
	}(n), x = {
		hookRetention: { active: !0 },
		atomicStartHook: { active: !0 },
		dynamicWorkflowCode: !0,
		hookResumeDedup: !0,
		hookForceClaim: !0,
		maxConcurrency: !0,
		inBandFence: !0,
		consumedThrough: !0,
		rateLimits: !0,
		locks: !0
	};
	return {
		specVersion: rc$1(process.env, {
			inBandFence: x.inBandFence,
			rateLimits: x.rateLimits,
			locks: x.locks
		}),
		capabilities: x,
		...c,
		...h,
		...function(e) {
			if (e.analytics !== void 0) return e.analytics;
			let t = process.env.WORKFLOW_LOCAL_ANALYTICS?.trim().toLowerCase();
			return t !== `0` && t !== `false`;
		}(n) && { analytics: p },
		experimental_usage: { getRun: (e) => p.usage.getRun(e) },
		...J(`world.streams`, {
			..._,
			...n.streamFlushIntervalMs !== void 0 && { streamFlushIntervalMs: n.streamFlushIntervalMs }
		}),
		async start() {
			if (await id(n.dataDir), await i.written(), !U) return;
			let e = rp(h), t = {
				...h.runs,
				list: (async (t) => {
					let n = await h.runs.list({
						...t,
						ownTagOnly: !0
					});
					return e.prefetch(n.data.map((e) => e.runId)), n;
				})
			}, r = async (t, n, r) => {
				let { runId: i, runSpecVersion: o } = n;
				await e.settle(i);
				let s = await c.queue(t, n, r);
				return await a(t, i, o), s;
			}, a = async (e, t, r) => {
				let i = Date.now();
				for (let a of iy(n.dataDir, t)) {
					let n = a.resumeAt ? new Date(a.resumeAt).getTime() : i, o = ah(n, i);
					if (o !== void 0) try {
						await c.queue(e, {
							runId: t,
							...r !== void 0 && { runSpecVersion: r },
							requestedAt: /* @__PURE__ */ new Date()
						}, {
							delaySeconds: o,
							idempotencyKey: `recovery-wait:${t}:${a.waitId}:${n}`
						});
					} catch (e) {
						console.warn(`[world-local] Failed to re-arm wait ${a.waitId} of run ${t}: ${e}`);
					}
				}
			};
			await id$1(t, r, `world-local`, void 0, { queueLost: !0 });
		},
		releaseOrphanedSteps(e) {
			return np(h, e);
		},
		async close() {
			try {
				await c.close();
			} finally {
				await i.current().catch(() => {}), nu(n.dataDir).close();
			}
		},
		async clear() {
			let e = nu(n.dataDir);
			await e.transactAsync(() => {
				if (r === void 0) {
					for (let t of [
						`events`,
						`steps`,
						`waits`,
						`hooks`,
						`hook_disposals`,
						`hook_tokens`,
						`hook_resumes`,
						`start_hook_rejections`,
						`stream_chunks`,
						`snapshots`,
						`lock_calls`,
						`locks`,
						`runs`
					]) e.run(`DELETE FROM ${t}`);
					rg(e);
					return;
				}
				let t = `SELECT run_id FROM runs WHERE tag = ?`;
				rg(e, {
					runIdsSql: t,
					params: [r]
				});
				for (let n of [
					`events`,
					`steps`,
					`waits`,
					`hook_disposals`,
					`hook_resumes`,
					`snapshots`,
					`lock_calls`
				]) e.run(`DELETE FROM ${n} WHERE run_id IN (${t})`, r);
				e.run(`DELETE FROM locks WHERE tag = ?`, r), e.run(`DELETE FROM hook_tokens WHERE run_id IN (${t}) OR hook_id IN (SELECT hook_id FROM hooks WHERE tag = ?)`, r, r), e.run(`DELETE FROM hooks WHERE tag = ?`, r), e.run(`DELETE FROM start_hook_rejections WHERE tag = ?`, r), e.run(`DELETE FROM stream_chunks WHERE tag = ?`, r), e.run(`DELETE FROM runs WHERE tag = ?`, r);
			}), await ic(n.dataDir, r), await e.reclaimFreePages();
		}
	};
}
function iy(e, t) {
	return nu(e).all(`SELECT doc FROM waits WHERE run_id = ?`, t).map((e) => W(e.doc)).filter((e) => e.status === `waiting`);
}
const LOCAL_WORKFLOW_DELIVERY_TIMEOUT_ENV_NAMES = [`WORKFLOW_LOCAL_BODY_TIMEOUT_MS`, `WORKFLOW_LOCAL_HEADERS_TIMEOUT_MS`];
function applyLocalWorkflowWorldDeliveryTimeoutDefaults(e = process.env) {
	for (let t of LOCAL_WORKFLOW_DELIVERY_TIMEOUT_ENV_NAMES) (e[t] === void 0 || e[t] === ``) && (e[t] = `0`);
}
function assertLocalWorkflowQueueAuthEnforced(e = process.env) {
	if (e.WORKFLOW_QUEUE_AUTH?.trim().toLowerCase() === `off`) throw Error(`eve start refuses WORKFLOW_QUEUE_AUTH=off with the local Workflow world: anyone who can reach the server could then forge workflow deliveries and act as any user. Unset WORKFLOW_QUEUE_AUTH. To serve an agent from several processes, use the Postgres world.`);
}
function resolveLocalWorkflowWorldDataDirectory(e) {
	return join(resolveDevelopmentStateDirectory(e), `.workflow-data`);
}
const wrappedStreams = /* @__PURE__ */ new WeakSet();
function reconnectAbortStreams(e) {
	let t = e.streams;
	if (t === void 0 || typeof t.get != `function` || wrappedStreams.has(t)) return e;
	wrappedStreams.add(t);
	let n = t.get.bind(t);
	let r = typeof t.getInfo == `function` ? t.getInfo.bind(t) : void 0;
	return t.get = async (e, t, i) => !(t.startsWith(`strm_`) && t.endsWith(`_system_abort`) && t.length > 18) || i !== void 0 && i !== 0 ? await n(e, t, i) : function(e) {
		let t = !1;
		let n = 0;
		let r = 25;
		let i = 0;
		let a = 0;
		let o;
		let s;
		let c;
		let l;
		async function waitBackoff(e) {
			if (t) return !0;
			if (a += 1, Date.now() - e >= 1e3 ? (r = 25, i = 0) : i += 1, i > 50 || a > 1e3) return !1;
			let n = r;
			return r = Math.min(r * 2, 1e3), await new Promise((e) => {
				l = e, c = setTimeout(() => {
					c = void 0, l = void 0, e();
				}, n), c.unref?.();
			}), !0;
		}
		async function isStreamFinishedEmpty() {
			if (e.getInfo === void 0) return !1;
			try {
				let t = await e.getInfo(e.runId, e.name);
				return t.done && t.tailIndex < 0;
			} catch (e) {
				return isTerminalStreamError(e);
			}
		}
		function releaseReader(e, t) {
			o === e && (o = void 0), s === e && (s = void 0), t && e.cancel().catch(() => {});
		}
		return new ReadableStream({
			async pull(r) {
				if (!t) {
					if (s !== void 0) {
						let e = s;
						try {
							for (;;) {
								let { done: n, value: i } = await e.read();
								if (t) return;
								if (n) {
									releaseReader(e, !1), r.close();
									return;
								}
								if (i !== void 0 && i.byteLength > 0) {
									r.enqueue(i);
									return;
								}
							}
						} catch (n) {
							releaseReader(e, !0), t || r.error(n);
							return;
						}
					}
					for (; !t;) {
						let i = Date.now();
						let a = n === 0 ? e.initialStartIndex : 0;
						n += 1;
						let c;
						try {
							c = await e.get(e.runId, e.name, a);
						} catch (e) {
							if (t) return;
							if (isTerminalStreamError(e) || !await waitBackoff(i)) {
								r.close();
								return;
							}
							continue;
						}
						if (t) {
							c.cancel().catch(() => {});
							return;
						}
						let l = c.getReader();
						o = l;
						let u = [];
						let d = 0;
						let f;
						let p;
						let m = !1;
						try {
							for (;;) {
								let { done: e, value: n } = await l.read();
								if (t) return;
								if (e) {
									releaseReader(l, !1);
									break;
								}
								if (n !== void 0 && n.byteLength !== 0 && (u.push(n), !((d += n.byteLength) < 4))) {
									if (f === void 0) {
										let e = readHeaderBytes(u);
										let t = isFormatPrefixBytes(e) ? void 0 : new DataView(e.buffer, e.byteOffset, 4).getUint32(0, !1);
										if (t === void 0 || t < 4 || t > 1e8) {
											s = l, r.enqueue(concatChunks(u, d));
											return;
										}
										f = 4 + t;
									}
									if (d >= f) {
										releaseReader(l, !0), r.enqueue(concatChunks(u, d)), r.close();
										return;
									}
								}
							}
						} catch (e) {
							m = !0, p = e, releaseReader(l, !0);
						}
						if (t) return;
						if (m && isTerminalStreamError(p)) {
							r.close();
							return;
						}
						if (await isStreamFinishedEmpty()) {
							t || r.close();
							return;
						}
						if (!await waitBackoff(i)) {
							r.close();
							return;
						}
					}
				}
			},
			cancel(e) {
				t = !0, c !== void 0 && (clearTimeout(c), c = void 0);
				let n = l;
				l = void 0, n?.();
				let r = o;
				o = void 0, s = void 0, r !== void 0 && r.cancel(e).catch(() => {});
			}
		});
	}({
		get: n,
		getInfo: r,
		initialStartIndex: i,
		name: t,
		runId: e
	}), e;
}
function isTerminalStreamError(e) {
	if (isRunExpired(e) || isRunNotFound(e)) return !0;
	for (let t of walkCauseChain(e)) if (typeof t == `object` && t && `status` in t && t.status === 410) return !0;
	return !1;
}
function isFormatPrefixBytes(e) {
	for (let t = 0; t < 4; t += 1) {
		let n = e[t];
		if (!(n >= 48 && n <= 57) && !(n >= 97 && n <= 122)) return !1;
	}
	return !0;
}
function readHeaderBytes(e) {
	let t = /* @__PURE__ */ new Uint8Array(4);
	let n = 0;
	for (let r of e) {
		let e = Math.min(4 - n, r.byteLength);
		if (t.set(r.subarray(0, e), n), (n += e) === 4) break;
	}
	return t;
}
function concatChunks(e, t) {
	if (e.length === 1) return e[0];
	let n = new Uint8Array(t);
	let r = 0;
	for (let t of e) n.set(t, r), r += t.byteLength;
	return n;
}
const log = createLogger(`execution.session-inbox.stranded-replay-guard`);
const STRANDED_RUNS = {
	["workflowEntry"]: `session`,
	["turnWorkflow"]: `session`,
	["workflowToolRunWorkflow"]: `retire`,
	["subscriptionWorkflow"]: `retire`,
	["subscriptionKeyWorkflow"]: `retire`,
	["sessionTimeoutWorkflow"]: `replay`,
	["subscriptionDeliveryWorkflow"]: `replay`
};
function guardStrandedSessionReplay(e) {
	if (routesToOwnerDeployment(e)) return e;
	let { name: t } = resolveInstalledPackageInfo();
	let n = /* @__PURE__ */ new Map();
	for (let [e, r] of Object.entries(STRANDED_RUNS)) r !== `replay` && n.set(`workflow//${t}//${e}`, r);
	let r = e.createQueueHandler.bind(e);
	return e.createQueueHandler = (t, i) => r(t, async (r, a) => {
		let o = n.get(a.queueName.slice(t.length));
		let s = function(e) {
			if (typeof e != `object` || !e || `__healthCheck` in e) return;
			let t = e.runId;
			return typeof t == `string` && t.length > 0 ? t : void 0;
		}(r);
		if (!(o !== void 0 && s !== void 0 && await skipRetiredRun(e, s, o))) return await i(r, a);
	}), e;
}
async function skipRetiredRun(e, t, n) {
	let r = await readRetiredRun(e, t);
	if (r === void 0) return !1;
	switch (r.status !== `pending` && r.status !== `running` ? `replay` : n === `retire` || r.attributes["$eve.type"] === `subagent` ? `retire` : `park`) {
		case `replay`: return !1;
		case `retire`: return await retireRun(e, r), !0;
		case `park`: return logParkedSession(r), !0;
	}
}
async function readRetiredRun(e, t) {
	try {
		return await findRetiredOwnerRun(e, t);
	} catch (e) {
		if (isRunMissing(e)) return;
		throw e;
	}
}
async function retireRun(e, t) {
	try {
		await og$1(e, t.runId, { cancelReason: `Run retired: its eve deployment is no longer available` });
	} catch (e) {
		if (!isRunInactive(e)) throw e;
	}
	log.warn(`Retired stranded run`, {
		runId: t.runId,
		workflowName: t.workflowName,
		previousEveVersion: t.attributes["$eve.version"] ?? `unknown`,
		currentEveVersion: resolveInstalledPackageInfo().version
	});
}
function logParkedSession(e) {
	log.warn(`Skipping replay of stranded session run "${e.runId}" (owner eve ${e.attributes["$eve.version"] ?? `unknown`}, current ${resolveInstalledPackageInfo().version}). It remains active until an ordinary channel message, an explicit reset, or its session timeout ends it.`);
}
function detachLoopbackQueueTraceContext(e) {
	if (e.queueAuthMode !== `loopback`) return e;
	if (typeof e.queue == `function`) {
		let t = e.queue.bind(e);
		e.queue = (...e) => context.with(ROOT_CONTEXT, () => t(...e));
	}
	if (typeof e.queueBatch == `function`) {
		let t = e.queueBatch.bind(e);
		e.queueBatch = (...e) => context.with(ROOT_CONTEXT, () => t(...e));
	}
	if (typeof e.start == `function`) {
		let t = e.start.bind(e);
		e.start = () => context.with(ROOT_CONTEXT, () => t());
	}
	return e;
}
const WORKFLOW_COMPATIBILITY_PACKAGES = [`@workflow/core`, `@workflow/world`];
function parseVersionLine(e) {
	let t = /(\d+)\.(?:\d+|x|\*)(?:\.(?:\d+|x|\*))?(?:-([0-9A-Za-z.-]+))?/.exec(e.trim());
	if (t === null) return;
	let n = Number(t[1]);
	if (!Number.isInteger(n)) return;
	let r = t[2];
	return {
		major: n,
		prereleaseTag: r === void 0 ? void 0 : r.split(`.`)[0]
	};
}
function assertWorkflowWorldCompatibility(e) {
	let t = function(e) {
		for (let t of WORKFLOW_COMPATIBILITY_PACKAGES) {
			let n = e.dependencies?.[t] ?? e.peerDependencies?.[t];
			if (typeof n == `string` && n.trim().length > 0) return {
				packageName: t,
				range: n
			};
		}
	}(e.worldManifest);
	if (t === void 0) return;
	let n = parseVersionLine(t.range);
	let r = parseVersionLine(e.expectedWorkflowVersion);
	if (n === void 0 || r === void 0 || !(n.major !== r.major || n.prereleaseTag !== void 0 && r.prereleaseTag !== void 0 && n.prereleaseTag !== r.prereleaseTag)) return;
	let i = n.prereleaseTag === void 0 ? `${String(n.major)}.x` : `${String(n.major)}.x (${n.prereleaseTag} line)`;
	throw Error(`Configured Workflow world "${e.worldPackageName}" targets ${t.packageName} ${i}, but this eve release requires the ${t.packageName} ${r.prereleaseTag === void 0 ? `${String(r.major)}.x` : `${String(r.major)}.0.0-${r.prereleaseTag} line`}. Install a matching world, e.g. \`pnpm add ${e.worldPackageName}@${e.expectedWorkflowVersion}\`.`);
}
function validateWorkflowWorld(e) {
	var t;
	if (function(e) {
		if (e === void 0) return;
		let t = resolveExpectedWorkflowVersion();
		if (t === void 0) return;
		let n;
		try {
			let t = createRequire(import.meta.url).resolve(`${e}/package.json`);
			n = JSON.parse(readFileSync(t, `utf8`));
		} catch {
			return;
		}
		assertWorkflowWorldCompatibility({
			expectedWorkflowVersion: t,
			worldManifest: n,
			worldPackageName: e
		});
	}(e.packageName), !(typeof (t = e.world) == `object` && t && `createQueueHandler` in t && typeof t.createQueueHandler == `function` && `events` in t && typeof t.events == `object` && t.events !== null && `specVersion` in t && typeof t.specVersion == `number`)) throw Error(`Configured Workflow world factory did not return a valid World.`);
}
const WORKFLOW_PRUNE_ROLE = `prune`;
const WORKFLOW_PRUNE_COMMAND = [
	`node`,
	`node_modules/@workflow/world-postgres/bin/prune.js`,
	`--in-cluster`
];
const MAX_TIMER_MS = 2 ** 31 - 1;
function readWorkflowRole(e = process.env) {
	return e.WORKFLOW_ROLE?.trim() || void 0;
}
function resolveWorkflowRole(e = process.env) {
	let t = readWorkflowRole(e);
	if (t === void 0 || t === `service` || t === `worker`) return t;
	throw Error(t === WORKFLOW_PRUNE_ROLE ? `WORKFLOW_ROLE=${WORKFLOW_PRUNE_ROLE}: eve doesn't run the @workflow/world-postgres prune job. Set the chart's versionPinning.prune.command to [${WORKFLOW_PRUNE_COMMAND.join(`, `)}].` : `WORKFLOW_ROLE must be "service" or "worker" for eve, got ${JSON.stringify(t)}.`);
}
function resolveWorkflowShutdownGraceMs(e = process.env) {
	let t = Number(e.WORKFLOW_POSTGRES_SHUTDOWN_GRACE_MS?.trim() || 0);
	return Number.isSafeInteger(t) && t > 0 ? t : 0;
}
function extendByWorkflowShutdownGrace(e, t = process.env) {
	return Math.min(e + resolveWorkflowShutdownGraceMs(t), MAX_TIMER_MS);
}
async function installWorkflowWorld(e) {
	e.packageName === "@workflow/world-postgres" && resolveWorkflowRole(), validateWorkflowWorld(e);
	let t = detachLoopbackQueueTraceContext(reconnectAbortStreams(guardStrandedSessionReplay(e.world)));
	setWorld(t), await W$2(), await t.start?.(), installedWorld = t, registerWorkflowWorldCloser(closeWorkflowWorld);
}
let installedWorld;
async function closeWorkflowWorld() {
	let e = installedWorld;
	if (installedWorld = void 0, e?.close === void 0) return;
	let t;
	let n = new Promise((e) => {
		t = setTimeout(() => {
			console.error(`[eve] Workflow world close timed out; continuing shutdown.`), e();
		}, extendByWorkflowShutdownGrace(5e3)), t.unref?.();
	});
	try {
		await Promise.race([e.close(), n]);
	} catch (e) {
		console.error(`[eve] failed to close the Workflow world: ${toErrorMessage(e)}`);
	} finally {
		clearTimeout(t);
	}
}
const BUILD_DEPLOYMENT_ID_PATTERN = /^eve_[a-f0-9]{32}$/;
function installWorkflowDeploymentId(e) {
	BUILD_DEPLOYMENT_ID_PATTERN.test(e) && (process.env.VERCEL_DEPLOYMENT_ID || process.env.WORKFLOW_DEPLOYMENT_ID || (process.env.WORKFLOW_DEPLOYMENT_ID = e));
}
function shouldInstallSandboxShutdown(e) {
	return !(isEveDevEnvironment() || e.EVE_DEVELOPMENT_SANDBOX_RUN_ID !== void 0 || isVercelEnvironment(e));
}
async function runSandboxShutdown(e) {
	let t;
	let n = new Promise((n) => {
		t = setTimeout(() => {
			e(`eve: sandbox shutdown timed out; continuing exit`), n();
		}, 15e3), t.unref?.();
	});
	try {
		let { shutdownActiveSandboxConnections: t } = await import("./_31.mjs");
		await Promise.race([t({ log: e }), n]);
	} finally {
		clearTimeout(t);
	}
}
function installSandboxShutdown(e) {
	shouldInstallSandboxShutdown(e.env) && e.nitroApp?.hooks?.hook(`close`, async () => {
		await runSandboxShutdown(e.log);
	});
}
function sandboxShutdownPlugin(e) {
	installSandboxShutdown({
		env: process.env,
		log: (e) => console.error(e),
		nitroApp: e
	});
}
function tcpSocket(e) {
	return e._parent ?? e;
}
function upgraded(e) {
	return e.parser === null;
}
function connectionDrainPlugin(e) {
	if (e?.hooks === void 0) return;
	let t = /* @__PURE__ */ new Map();
	let n = /* @__PURE__ */ new WeakSet();
	let r = !1;
	let onSocket = (e) => {
		let { socket: r } = e;
		t.set(r, {
			socket: r,
			inFlight: 0
		}), r.once(`close`, () => t.delete(r));
		let { server: i } = r;
		i instanceof Server && !n.has(i) && (n.add(i), i.on(`secureConnection`, (e) => {
			let n = t.get(tcpSocket(e));
			n !== void 0 && (n.socket = e);
		}));
	};
	let onRequestStart = (e) => {
		let { socket: n } = e;
		let r = t.get(tcpSocket(n));
		r !== void 0 && (r.inFlight += 1);
	};
	let onResponseFinish = (e) => {
		let { socket: n } = e;
		let i = t.get(tcpSocket(n));
		i !== void 0 && (--i.inFlight, r && i.inFlight === 0 && n.destroySoon());
	};
	subscribe(`net.server.socket`, onSocket), subscribe(`http.server.request.start`, onRequestStart), subscribe(`http.server.response.finish`, onResponseFinish), e.hooks.hook(`shutdown`, () => {
		r = !0;
		for (let { socket: e, inFlight: n } of t.values()) n === 0 && !upgraded(e) && e.destroy();
	}), e.hooks.hook(`close`, () => {
		unsubscribe(`net.server.socket`, onSocket), unsubscribe(`http.server.request.start`, onRequestStart), unsubscribe(`http.server.response.finish`, onResponseFinish), t.clear();
	});
}
export { applyLocalWorkflowWorldDeliveryTimeoutDefaults, assertLocalWorkflowQueueAuthEnforced, closeInstalledWorkflowWorld, connectionDrainPlugin, ensureWorkflowWorldInstalled, installWorkflowDeploymentId, installWorkflowWorld, resolveLocalWorkflowWorldDataDirectory, ry, sandboxShutdownPlugin };
