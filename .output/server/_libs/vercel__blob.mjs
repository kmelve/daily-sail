import { require_dist } from "./vercel__oidc.mjs";
var import_dist = require_dist();
var supportsNewBlobFromArrayBuffer = new Promise((resolve) => {
	try {
		const helloAsArrayBuffer = new Uint8Array([
			104,
			101,
			108,
			108,
			111
		]);
		new Blob([helloAsArrayBuffer]).text().then((text) => {
			resolve(text === "hello");
		}).catch(() => {
			resolve(false);
		});
	} catch {
		resolve(false);
	}
});
function isWebReadableStream(value) {
	return typeof value === "object" && value !== null && typeof value.getReader === "function" && typeof value.cancel === "function";
}
function isArrayBuffer(value) {
	return value instanceof ArrayBuffer || Object.prototype.toString.call(value) === "[object ArrayBuffer]";
}
function isBlobWithStream(value) {
	return typeof value === "object" && value !== null && typeof value.stream === "function" && typeof value.arrayBuffer === "function" && typeof value.size === "number";
}
async function toReadableStream(value) {
	if (isWebReadableStream(value)) return value;
	if (isBlobWithStream(value)) return value.stream();
	if (isNodeJsReadableStream(value)) return nodeReadableToWeb(value);
	let streamValue;
	if (isArrayBuffer(value)) streamValue = new Uint8Array(value);
	else if (value instanceof Uint8Array) streamValue = value;
	else if (ArrayBuffer.isView(value)) streamValue = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
	else streamValue = stringToUint8Array(value);
	if (await supportsNewBlobFromArrayBuffer) {
		const blobPart = isArrayBuffer(streamValue.buffer) ? streamValue : new Uint8Array(streamValue);
		return new Blob([blobPart]).stream();
	}
	return new ReadableStream({ start(controller) {
		controller.enqueue(streamValue);
		controller.close();
	} });
}
function isNodeJsReadableStream(value) {
	return typeof value === "object" && value !== null && typeof value.pipe === "function" && value.readable && typeof value._read === "function" && typeof value._readableState === "object";
}
function findReadableToWeb(stream) {
	var _a2;
	let proto = Object.getPrototypeOf(stream);
	let toWeb;
	while (proto && proto !== Object.prototype) {
		const candidate = (_a2 = proto.constructor) == null ? void 0 : _a2.toWeb;
		if (typeof candidate === "function") toWeb = candidate;
		proto = Object.getPrototypeOf(proto);
	}
	return toWeb;
}
function toUint8ArrayChunk(value) {
	if (typeof value === "string") return stringToUint8Array(value);
	if (value instanceof Uint8Array) return value;
	if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
	if (isArrayBuffer(value)) return new Uint8Array(value);
	return stringToUint8Array(String(value));
}
function nodeReadableToWeb(stream) {
	const toWeb = findReadableToWeb(stream);
	if (toWeb) {
		const webStream = toWeb(stream);
		if (isWebReadableStream(webStream)) return webStream;
		if (typeof webStream === "object" && webStream !== null && isWebReadableStream(webStream.readable)) return webStream.readable;
	}
	if (typeof stream[Symbol.asyncIterator] === "function") {
		const iterator = stream[Symbol.asyncIterator]();
		return new ReadableStream({
			async pull(controller) {
				const { value, done } = await iterator.next();
				if (done) {
					controller.close();
					return;
				}
				controller.enqueue(toUint8ArrayChunk(value));
			},
			async cancel(reason) {
				var _a2;
				await ((_a2 = iterator.return) == null ? void 0 : _a2.call(iterator, reason));
			}
		});
	}
	throw new TypeError("Vercel Blob: Unsupported Readable stream; expected a Node.js Readable stream or an async iterable stream.");
}
function stringToUint8Array(s) {
	return new TextEncoder().encode(s);
}
async function getVercelOidcToken() {
	try {
		const token = (await (0, import_dist.getVercelOidcToken)()).trim();
		return token === "" ? void 0 : token;
	} catch {
		return;
	}
}
var defaultVercelBlobApiUrl = "https://vercel.com/api/blob";
function readEnv(name) {
	try {
		const value = process.env[name];
		return typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
	} catch {
		return;
	}
}
function parseStoreIdFromReadWriteToken(token) {
	const [, , , storeId = ""] = token.split("_");
	return storeId;
}
function base64UrlDecodeDelegationSegment(segment) {
	let base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
	const padding = 4 - base64.length % 4;
	if (padding !== 4) base64 += "=".repeat(padding);
	if (typeof atob === "function") return atob(base64);
	if (typeof Buffer !== "undefined") return Buffer.from(base64, "base64").toString("utf8");
	throw new BlobError("Cannot decode base64: no atob or Buffer available.");
}
function parseStoreIdFromDelegationToken(delegationToken) {
	const dot = delegationToken.indexOf(".");
	if (dot < 0) throw new BlobError("Invalid delegation token format.");
	const payloadSeg = delegationToken.slice(0, dot);
	let parsed;
	try {
		parsed = JSON.parse(base64UrlDecodeDelegationSegment(payloadSeg));
	} catch {
		throw new BlobError("Invalid delegation token payload.");
	}
	if (!parsed.storeId || typeof parsed.storeId !== "string") throw new BlobError("Delegation token payload is missing `storeId`.");
	return normalizeStoreId(parsed.storeId);
}
function normalizeStoreId(storeId) {
	return storeId.startsWith("store_") ? storeId.slice(6) : storeId;
}
async function resolveBlobAuth(options) {
	var _a2, _b2;
	if (options == null ? void 0 : options.presignedUrlPayload) return {
		kind: "presigned",
		storeId: parseStoreIdFromDelegationToken(options.presignedUrlPayload.delegationToken)
	};
	if (options == null ? void 0 : options.token) {
		const storeId = parseStoreIdFromReadWriteToken(options.token);
		return {
			kind: "readWrite",
			token: options.token,
			storeId
		};
	}
	const manualOidcToken = (_a2 = options == null ? void 0 : options.oidcToken) == null ? void 0 : _a2.trim();
	const oidcToken = manualOidcToken || await getVercelOidcToken();
	if (oidcToken) {
		const manualStoreId = (_b2 = options == null ? void 0 : options.storeId) == null ? void 0 : _b2.trim();
		if (manualStoreId) return {
			kind: "oidc",
			token: oidcToken,
			storeId: normalizeStoreId(manualStoreId)
		};
		const blobStoreId = readEnv("BLOB_STORE_ID");
		if (blobStoreId) return {
			kind: "oidc",
			token: oidcToken,
			storeId: normalizeStoreId(blobStoreId)
		};
		if (manualOidcToken) throw new BlobError("oidcToken was passed, but no storeId was found. Pass a `storeId` option or set `BLOB_STORE_ID` to use OIDC auth");
	}
	const readWrite = readEnv("BLOB_READ_WRITE_TOKEN");
	if (readWrite) return {
		kind: "readWrite",
		token: readWrite,
		storeId: parseStoreIdFromReadWriteToken(readWrite)
	};
	throw new BlobError("No blob credentials found. Pass a `token` option, set `BLOB_READ_WRITE_TOKEN`, or use `oidcToken` (or `VERCEL_OIDC_TOKEN`) with `storeId` or `BLOB_STORE_ID`.");
}
var BlobError = class extends Error {
	constructor(message) {
		super(`Vercel Blob: ${message}`);
	}
};
function isPlainObject(value) {
	if (typeof value !== "object" || value === null) return false;
	const prototype = Object.getPrototypeOf(value);
	return (prototype === null || prototype === Object.prototype || Object.getPrototypeOf(prototype) === null) && !(Symbol.toStringTag in value) && !(Symbol.iterator in value);
}
var disallowedPathnameCharacters = ["//"];
var cachedRequestDuplexSupport;
function supportsRequestDuplex() {
	if (cachedRequestDuplexSupport !== void 0) return cachedRequestDuplexSupport;
	try {
		let duplexAccessed = false;
		const hasContentType = new Request("https://vercel.com", {
			body: new ReadableStream(),
			method: "POST",
			get duplex() {
				duplexAccessed = true;
				return "half";
			}
		}).headers.has("Content-Type");
		cachedRequestDuplexSupport = duplexAccessed && !hasContentType;
	} catch {
		cachedRequestDuplexSupport = false;
	}
	return cachedRequestDuplexSupport;
}
function isLocalhostUrl(url) {
	return url.startsWith("http://localhost") || url.startsWith("http://127.0.0.1") || url.startsWith("http://[::1]");
}
function isBrowserLikeContext() {
	return typeof window !== "undefined" || typeof globalThis.importScripts === "function";
}
function supportsRequestStreams() {
	if (isBrowserLikeContext() && isLocalhostUrl(getApiUrl())) return false;
	return supportsRequestDuplex();
}
function getApiUrlOverride() {
	try {
		return process.env.VERCEL_BLOB_API_URL || process.env.NEXT_PUBLIC_VERCEL_BLOB_API_URL || null;
	} catch {
		return null;
	}
}
function getApiUrl(pathname = "") {
	var _a2;
	return `${(_a2 = getApiUrlOverride()) != null ? _a2 : defaultVercelBlobApiUrl}${pathname}`;
}
var TEXT_ENCODER = typeof TextEncoder === "function" ? new TextEncoder() : null;
function computeBodyLength(body) {
	if (!body) return 0;
	if (typeof body === "string") {
		if (TEXT_ENCODER) return TEXT_ENCODER.encode(body).byteLength;
		return new Blob([body]).size;
	}
	if ("byteLength" in body && typeof body.byteLength === "number") return body.byteLength;
	if ("size" in body && typeof body.size === "number") return body.size;
	return 0;
}
var createChunkTransformStream = (chunkSize, onProgress) => {
	let buffer = /* @__PURE__ */ new Uint8Array(0);
	return new TransformStream({
		transform(chunk, controller) {
			const newBuffer = new Uint8Array(buffer.length + chunk.byteLength);
			newBuffer.set(buffer);
			newBuffer.set(new Uint8Array(chunk), buffer.length);
			buffer = newBuffer;
			while (buffer.length >= chunkSize) {
				const newChunk = buffer.slice(0, chunkSize);
				controller.enqueue(newChunk);
				onProgress?.(newChunk.byteLength);
				buffer = buffer.slice(chunkSize);
			}
		},
		flush(controller) {
			if (buffer.length > 0) {
				controller.enqueue(buffer);
				onProgress?.(buffer.byteLength);
			}
		}
	});
};
function isReadableStream(value) {
	return typeof value === "object" && value !== null && typeof value.getReader === "function" && typeof value.cancel === "function";
}
function isStream(value) {
	if (isReadableStream(value)) return true;
	if (isNodeJsReadableStream(value)) return true;
	return false;
}
var addPresignedParams = (url, presignedUrlPayload) => {
	const urlObj = new URL(url);
	for (const [key, value] of Object.entries(presignedUrlPayload.params)) urlObj.searchParams.set(key, value);
	urlObj.searchParams.set("vercel-blob-delegation", presignedUrlPayload.delegationToken);
	urlObj.searchParams.set("vercel-blob-signature", presignedUrlPayload.signature);
	return urlObj.toString();
};
function isUrl(urlOrPathname) {
	return urlOrPathname.startsWith("http://") || urlOrPathname.startsWith("https://");
}
function isAllowedBlobUrl(url) {
	if (url.hostname.endsWith(".blob.vercel-storage.com")) return true;
	const apiUrlOverride = getApiUrlOverride();
	if (!apiUrlOverride) return false;
	try {
		return new URL(apiUrlOverride).origin === url.origin;
	} catch {
		return false;
	}
}
function constructBlobUrl(storeId, pathname, access) {
	return `https://${storeId}.${access}.blob.vercel-storage.com/${pathname}`;
}
var debugIsActive = false;
var _a, _b;
try {
	if (((_a = process.env.DEBUG) == null ? void 0 : _a.includes("blob")) || ((_b = process.env.NEXT_PUBLIC_DEBUG) == null ? void 0 : _b.includes("blob"))) debugIsActive = true;
} catch {}
function debug(message, ...args) {
	if (debugIsActive) console.debug(`vercel-blob: ${message}`, ...args);
}
var objectToString = Object.prototype.toString;
var isError = (value) => objectToString.call(value) === "[object Error]";
var errorMessages = /* @__PURE__ */ new Set([
	"network error",
	"Failed to fetch",
	"NetworkError when attempting to fetch resource.",
	"The Internet connection appears to be offline.",
	"Load failed",
	"Network request failed",
	"fetch failed",
	"terminated"
]);
function isNetworkError(error) {
	if (!(error && isError(error) && error.name === "TypeError" && typeof error.message === "string")) return false;
	if (error.message === "Load failed") return error.stack === void 0;
	return errorMessages.has(error.message);
}
function hasFetch() {
	return typeof fetch === "function";
}
function hasFetchWithUploadProgress() {
	return hasFetch() && supportsRequestStreams();
}
var CHUNK_SIZE = 65536;
var blobFetch = async ({ input, init, onUploadProgress }) => {
	debug("using fetch");
	let body;
	if (init.body) {
		if (onUploadProgress) {
			const stream = await toReadableStream(init.body);
			let loaded = 0;
			const chunkTransformStream = createChunkTransformStream(CHUNK_SIZE, (newLoaded) => {
				loaded += newLoaded;
				onUploadProgress(loaded);
			});
			body = stream.pipeThrough(chunkTransformStream);
		} else body = init.body;
	}
	const duplex = supportsRequestDuplex() && body && isStream(body) ? "half" : void 0;
	return fetch(input, {
		...init,
		...init.body ? { body } : {},
		duplex
	});
};
function hasXhr() {
	return typeof XMLHttpRequest !== "undefined";
}
var blobXhr = async ({ input, init, onUploadProgress }) => {
	debug("using xhr");
	let body = null;
	if (init.body) {
		if (isReadableStream(init.body)) body = await new Response(init.body).blob();
		else body = init.body;
	}
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open(init.method || "GET", input.toString(), true);
		if (onUploadProgress) xhr.upload.addEventListener("progress", (event) => {
			if (event.lengthComputable) onUploadProgress(event.loaded);
		});
		xhr.onload = () => {
			var _a2;
			if ((_a2 = init.signal) == null ? void 0 : _a2.aborted) {
				reject(new DOMException("The user aborted the request.", "AbortError"));
				return;
			}
			const headers = new Headers();
			xhr.getAllResponseHeaders().trim().split(/[\r\n]+/).forEach((line) => {
				const parts = line.split(": ");
				const key = parts.shift();
				const value = parts.join(": ");
				if (key) headers.set(key.toLowerCase(), value);
			});
			resolve(new Response(xhr.response, {
				status: xhr.status,
				statusText: xhr.statusText,
				headers
			}));
		};
		xhr.onerror = () => {
			reject(/* @__PURE__ */ new TypeError("Network request failed"));
		};
		xhr.ontimeout = () => {
			reject(/* @__PURE__ */ new TypeError("Network request timed out"));
		};
		xhr.onabort = () => {
			reject(new DOMException("The user aborted a request.", "AbortError"));
		};
		if (init.headers) new Headers(init.headers).forEach((value, key) => {
			xhr.setRequestHeader(key, value);
		});
		if (init.signal) {
			init.signal.addEventListener("abort", () => {
				xhr.abort();
			});
			if (init.signal.aborted) {
				xhr.abort();
				return;
			}
		}
		xhr.send(body);
	});
};
var blobRequest = async ({ input, init, onUploadProgress }) => {
	if (onUploadProgress) {
		if (hasFetchWithUploadProgress()) return blobFetch({
			input,
			init,
			onUploadProgress
		});
		if (hasXhr()) return blobXhr({
			input,
			init,
			onUploadProgress
		});
	}
	if (hasFetch()) return blobFetch({
		input,
		init
	});
	if (hasXhr()) return blobXhr({
		input,
		init
	});
	throw new Error("No request implementation available");
};
var MAX_TIMEOUT_MS = 0x7fffffff;
function sleep(ms, signal) {
	var _a2;
	if (signal == null ? void 0 : signal.aborted) return Promise.reject((_a2 = signal.reason) != null ? _a2 : new DOMException("The operation was aborted.", "AbortError"));
	return new Promise((resolve, reject) => {
		const onAbort = () => {
			var _a3;
			clearTimeout(timer);
			reject((_a3 = signal == null ? void 0 : signal.reason) != null ? _a3 : new DOMException("The operation was aborted.", "AbortError"));
		};
		const timer = setTimeout(() => {
			signal?.removeEventListener("abort", onAbort);
			resolve();
		}, ms);
		signal?.addEventListener("abort", onAbort, { once: true });
	});
}
async function retry(fn, options) {
	const { retries, factor = 2, minTimeout = 1e3, maxTimeout = 1e400, randomize = true, signal, onRetry } = options;
	const maxRetries = retries > 0 ? retries : 0;
	for (let attempt = 0;; attempt++) {
		let bailed = false;
		let bailError;
		let rejectOnBail;
		const bailPromise = new Promise((_resolve, reject) => {
			rejectOnBail = reject;
		});
		bailPromise.catch(() => {});
		const bail = (error) => {
			if (!bailed) {
				bailed = true;
				bailError = error;
				rejectOnBail?.(error);
			}
		};
		let result;
		try {
			result = await Promise.race([fn(bail, attempt + 1), bailPromise]);
		} catch (error) {
			if (bailed) throw bailError;
			if (attempt >= maxRetries) throw error;
			onRetry?.(error, attempt + 1);
			const random = randomize ? Math.random() + 1 : 1;
			await sleep(Math.min(Math.round(random * Math.max(minTimeout, 1) * factor ** attempt), maxTimeout, MAX_TIMEOUT_MS), signal);
			continue;
		}
		if (bailed) throw bailError;
		return result;
	}
}
var BlobAccessError = class extends BlobError {
	constructor() {
		super("Access denied, please provide a valid token for this resource.");
	}
};
var BlobOidcEnvironmentNotAllowedError = class extends BlobError {
	constructor(message) {
		super(message != null ? message : "OIDC is enabled for this project, but not for this token's environment.");
	}
};
var BlobContentTypeNotAllowedError = class extends BlobError {
	constructor(message) {
		super(`Content type mismatch, ${message}.`);
	}
};
var BlobPathnameMismatchError = class extends BlobError {
	constructor(message) {
		super(`Pathname mismatch, ${message}. Check the pathname used in upload() or put() matches the one from the client token.`);
	}
};
var BlobClientTokenExpiredError = class extends BlobError {
	constructor() {
		super("Client token has expired.");
	}
};
var BlobFileTooLargeError = class extends BlobError {
	constructor(message) {
		super(`File is too large, ${message}.`);
	}
};
var BlobStoreNotFoundError = class extends BlobError {
	constructor() {
		super("This store does not exist.");
	}
};
var BlobStoreSuspendedError = class extends BlobError {
	constructor() {
		super("This store has been suspended.");
	}
};
var BlobUnknownError = class extends BlobError {
	constructor() {
		super("Unknown error, please visit https://vercel.com/help.");
	}
};
var BlobNotFoundError = class extends BlobError {
	constructor() {
		super("The requested blob does not exist");
	}
};
var BlobServiceNotAvailable = class extends BlobError {
	constructor() {
		super("The blob service is currently not available. Please try again.");
	}
};
var BlobServiceRateLimited = class extends BlobError {
	constructor(seconds) {
		super(`Too many requests please lower the number of concurrent requests ${seconds ? ` - try again in ${seconds} seconds` : ""}.`);
		this.retryAfter = seconds != null ? seconds : 0;
	}
};
var BlobRequestAbortedError = class extends BlobError {
	constructor() {
		super("The request was aborted.");
	}
};
var BlobPreconditionFailedError = class extends BlobError {
	constructor() {
		super("Precondition failed: ETag mismatch.");
	}
};
var BLOB_API_VERSION = 13;
function getApiVersion() {
	let versionOverride = null;
	try {
		versionOverride = process.env.VERCEL_BLOB_API_VERSION_OVERRIDE || process.env.NEXT_PUBLIC_VERCEL_BLOB_API_VERSION_OVERRIDE;
	} catch {}
	return `${versionOverride != null ? versionOverride : BLOB_API_VERSION}`;
}
function getRetries() {
	try {
		const retries = process.env.VERCEL_BLOB_RETRIES || "10";
		return parseInt(retries, 10);
	} catch {
		return 10;
	}
}
function createBlobServiceRateLimited(response) {
	const retryAfter = response.headers.get("retry-after");
	return new BlobServiceRateLimited(retryAfter ? parseInt(retryAfter, 10) : void 0);
}
async function getBlobError(response) {
	var _a2, _b2, _c;
	let code;
	let message;
	try {
		const data = await response.json();
		code = (_b2 = (_a2 = data.error) == null ? void 0 : _a2.code) != null ? _b2 : "unknown_error";
		message = (_c = data.error) == null ? void 0 : _c.message;
	} catch {
		code = "unknown_error";
	}
	if ((message == null ? void 0 : message.includes("contentType")) && message.includes("is not allowed")) code = "content_type_not_allowed";
	if ((message == null ? void 0 : message.includes("\"pathname\"")) && message.includes("does not match the token payload")) code = "client_token_pathname_mismatch";
	if (message === "Token expired") code = "client_token_expired";
	if (message == null ? void 0 : message.includes("the file length cannot be greater than")) code = "file_too_large";
	if ((message == null ? void 0 : message.startsWith("OIDC is enabled for this project, but not for the")) && message.includes("environment.")) code = "oidc_environment_not_allowed";
	let error;
	switch (code) {
		case "store_suspended":
			error = new BlobStoreSuspendedError();
			break;
		case "forbidden":
			error = new BlobAccessError();
			break;
		case "oidc_environment_not_allowed":
			error = new BlobOidcEnvironmentNotAllowedError(message);
			break;
		case "content_type_not_allowed":
			error = new BlobContentTypeNotAllowedError(message);
			break;
		case "client_token_pathname_mismatch":
			error = new BlobPathnameMismatchError(message);
			break;
		case "client_token_expired":
			error = new BlobClientTokenExpiredError();
			break;
		case "file_too_large":
			error = new BlobFileTooLargeError(message);
			break;
		case "not_found":
			error = new BlobNotFoundError();
			break;
		case "client_token_not_allowed":
			error = new BlobError(message != null ? message : "This operation is not available when using a client token. Use a read–write or OIDC token on the server.");
			break;
		case "store_not_found":
			error = new BlobStoreNotFoundError();
			break;
		case "bad_request":
			error = new BlobError(message != null ? message : "Bad request");
			break;
		case "service_unavailable":
			error = new BlobServiceNotAvailable();
			break;
		case "rate_limited":
			error = createBlobServiceRateLimited(response);
			break;
		case "precondition_failed":
			error = new BlobPreconditionFailedError();
			break;
		default: error = new BlobUnknownError();
	}
	return {
		code,
		error
	};
}
function isAbortError(error) {
	return typeof error === "object" && error !== null && "name" in error && error.name === "AbortError";
}
function getTimeoutReason(signal) {
	const reason = (signal == null ? void 0 : signal.aborted) ? signal.reason : void 0;
	return typeof reason === "object" && reason !== null && reason.name === "TimeoutError" ? reason : void 0;
}
function isTypeError(error) {
	return error instanceof TypeError || typeof error === "object" && error !== null && "name" in error && error.name === "TypeError";
}
async function requestApi(pathname, init, commandOptions) {
	var _a2, _b2;
	const apiVersion = getApiVersion();
	const auth = await resolveBlobAuth(commandOptions);
	const bearerToken = auth.kind === "presigned" ? void 0 : auth.token;
	const extraHeaders = getProxyThroughAlternativeApiHeaderFromEnv();
	let requestInput = getApiUrl(pathname);
	if (commandOptions == null ? void 0 : commandOptions.presignedUrlPayload) requestInput = addPresignedParams(requestInput, commandOptions.presignedUrlPayload);
	const requestId = `${auth.storeId}:${Date.now()}:${Math.random().toString(16).slice(2)}`;
	let retryCount = 0;
	let bodyLength = 0;
	let totalLoaded = 0;
	const sendBodyLength = (commandOptions == null ? void 0 : commandOptions.onUploadProgress) || shouldUseXContentLength();
	if (init.body && sendBodyLength) bodyLength = computeBodyLength(init.body);
	if (commandOptions == null ? void 0 : commandOptions.onUploadProgress) commandOptions.onUploadProgress({
		loaded: 0,
		total: bodyLength,
		percentage: 0
	});
	let apiResponse;
	try {
		apiResponse = await retry(async (bail) => {
			var _a3;
			let res;
			try {
				res = await blobRequest({
					input: requestInput,
					init: {
						...init,
						headers: {
							"x-api-blob-request-id": requestId,
							"x-vercel-blob-store-id": auth.storeId,
							"x-api-blob-request-attempt": String(retryCount),
							"x-api-version": apiVersion,
							...sendBodyLength ? { "x-content-length": String(bodyLength) } : {},
							...bearerToken !== void 0 ? { authorization: `Bearer ${bearerToken}` } : {},
							...extraHeaders,
							...init.headers
						}
					},
					onUploadProgress: (commandOptions == null ? void 0 : commandOptions.onUploadProgress) ? (loaded) => {
						var _a4;
						const total = bodyLength !== 0 ? bodyLength : loaded;
						totalLoaded = loaded;
						const percentage = bodyLength > 0 ? Number((loaded / total * 100).toFixed(2)) : 0;
						if (percentage === 100 && bodyLength > 0) return;
						(_a4 = commandOptions.onUploadProgress) == null || _a4.call(commandOptions, {
							loaded,
							total,
							percentage
						});
					} : void 0
				});
			} catch (error2) {
				const timeoutReason = getTimeoutReason(init.signal);
				if (timeoutReason) {
					bail(timeoutReason);
					return;
				}
				if (isAbortError(error2) || ((_a3 = init.signal) == null ? void 0 : _a3.aborted)) {
					bail(new BlobRequestAbortedError());
					return;
				}
				if (isNetworkError(error2)) throw error2;
				if (isTypeError(error2)) {
					bail(error2);
					return;
				}
				throw error2;
			}
			if (res.ok) return res;
			const { code, error } = await getBlobError(res);
			if (code === "unknown_error" || code === "service_unavailable" || code === "internal_server_error") throw error;
			bail(error);
		}, {
			retries: getRetries(),
			signal: (_a2 = init.signal) != null ? _a2 : void 0,
			onRetry: (error) => {
				if (error instanceof Error) debug(`retrying API request to ${pathname}`, error.message);
				retryCount = retryCount + 1;
			}
		});
	} catch (error) {
		const timeoutReason = getTimeoutReason(init.signal);
		if (timeoutReason) throw timeoutReason;
		if (isAbortError(error) || ((_b2 = init.signal) == null ? void 0 : _b2.aborted)) throw new BlobRequestAbortedError();
		throw error;
	}
	if (!apiResponse) throw new BlobUnknownError();
	if (commandOptions == null ? void 0 : commandOptions.onUploadProgress) commandOptions.onUploadProgress({
		loaded: totalLoaded,
		total: totalLoaded,
		percentage: 100
	});
	return await apiResponse.json();
}
function getProxyThroughAlternativeApiHeaderFromEnv() {
	const extraHeaders = {};
	try {
		if ("VERCEL_BLOB_PROXY_THROUGH_ALTERNATIVE_API" in process.env && process.env.VERCEL_BLOB_PROXY_THROUGH_ALTERNATIVE_API !== void 0) extraHeaders["x-proxy-through-alternative-api"] = process.env.VERCEL_BLOB_PROXY_THROUGH_ALTERNATIVE_API;
		else if ("NEXT_PUBLIC_VERCEL_BLOB_PROXY_THROUGH_ALTERNATIVE_API" in process.env && process.env.NEXT_PUBLIC_VERCEL_BLOB_PROXY_THROUGH_ALTERNATIVE_API !== void 0) extraHeaders["x-proxy-through-alternative-api"] = process.env.NEXT_PUBLIC_VERCEL_BLOB_PROXY_THROUGH_ALTERNATIVE_API;
	} catch {}
	return extraHeaders;
}
function shouldUseXContentLength() {
	try {
		return process.env.VERCEL_BLOB_USE_X_CONTENT_LENGTH === "1";
	} catch {
		return false;
	}
}
var optimizeImageFormatToMimeType = {
	jpeg: "image/jpeg",
	png: "image/png",
	webp: "image/webp",
	avif: "image/avif"
};
function validateOptimizeImageOptions(optimizeImage) {
	if (typeof optimizeImage !== "object" || optimizeImage === null) throw new BlobError("optimizeImage must be an object, see usage");
	const { width, quality, format } = optimizeImage;
	if (!Number.isInteger(width) || width < 1 || width > 8192) throw new BlobError("optimizeImage.width must be an integer between 1 and 8192");
	if (quality !== void 0 && (!Number.isInteger(quality) || quality < 1 || quality > 100)) throw new BlobError("optimizeImage.quality must be an integer between 1 and 100");
	if (format !== void 0 && !(format in optimizeImageFormatToMimeType)) throw new BlobError(`optimizeImage.format must be one of: ${Object.keys(optimizeImageFormatToMimeType).join(", ")}`);
}
function validateOptimizeImageSourceContentType(contentType) {
	if (contentType && contentType !== "application/octet-stream" && !contentType.startsWith("image/")) throw new BlobError(`optimizeImage requires an image body, but the content type is "${contentType}"`);
}
function addOptimizeImageParams(params, optimizeImage) {
	var _a2;
	validateOptimizeImageOptions(optimizeImage);
	params.set("width", String(optimizeImage.width));
	params.set("quality", String((_a2 = optimizeImage.quality) != null ? _a2 : 75));
	if (optimizeImage.format) params.set("format", optimizeImageFormatToMimeType[optimizeImage.format]);
}
var putOptionHeaderMap = {
	cacheControlMaxAge: "x-cache-control-max-age",
	addRandomSuffix: "x-add-random-suffix",
	allowOverwrite: "x-allow-overwrite",
	contentType: "x-content-type",
	access: "x-vercel-blob-access",
	ifMatch: "x-if-match",
	ttlDays: "x-ttl-days"
};
function toPutBlobResult(response) {
	return {
		url: response.url,
		downloadUrl: response.downloadUrl,
		pathname: response.pathname,
		contentType: response.contentType,
		contentDisposition: response.contentDisposition,
		etag: response.etag,
		...response.expiresAt && { expiresAt: new Date(response.expiresAt) }
	};
}
function createPutHeaders(allowedOptions, options) {
	const headers = {};
	headers[putOptionHeaderMap.access] = options.access;
	if (allowedOptions.includes("contentType") && options.contentType) headers[putOptionHeaderMap.contentType] = options.contentType;
	if (allowedOptions.includes("addRandomSuffix") && options.addRandomSuffix !== void 0) headers[putOptionHeaderMap.addRandomSuffix] = options.addRandomSuffix ? "1" : "0";
	if (allowedOptions.includes("ifMatch") && options.ifMatch) {
		if (options.allowOverwrite === false) throw new BlobError("ifMatch and allowOverwrite: false are contradictory. ifMatch is used for conditional overwrites, which requires allowOverwrite to be true.");
		headers[putOptionHeaderMap.ifMatch] = options.ifMatch;
		if (allowedOptions.includes("allowOverwrite") && options.allowOverwrite === void 0) headers[putOptionHeaderMap.allowOverwrite] = "1";
	}
	if (allowedOptions.includes("allowOverwrite") && options.allowOverwrite !== void 0) headers[putOptionHeaderMap.allowOverwrite] = options.allowOverwrite ? "1" : "0";
	if (allowedOptions.includes("cacheControlMaxAge") && options.cacheControlMaxAge !== void 0) headers[putOptionHeaderMap.cacheControlMaxAge] = options.cacheControlMaxAge.toString();
	if (allowedOptions.includes("ttlDays") && options.ttlDays !== void 0) headers[putOptionHeaderMap.ttlDays] = options.ttlDays.toString();
	return headers;
}
async function createPutOptions({ pathname, options, extraChecks, getToken }) {
	if (!pathname) throw new BlobError("pathname is required");
	if (pathname.length > 950) throw new BlobError(`pathname is too long, maximum length is 950`);
	for (const invalidCharacter of disallowedPathnameCharacters) if (pathname.includes(invalidCharacter)) throw new BlobError(`pathname cannot contain "${invalidCharacter}", please encode it if needed`);
	if (!options) throw new BlobError("missing options, see usage");
	if (options.access !== "public" && options.access !== "private") throw new BlobError("access must be \"private\" or \"public\", see https://vercel.com/docs/vercel-blob");
	if (extraChecks) extraChecks(options);
	if (getToken) options.token = await getToken(pathname, options);
	return options;
}
function createCompleteMultipartUploadMethod({ allowedOptions, getToken, extraChecks }) {
	return async (pathname, parts, optionsInput) => {
		const options = await createPutOptions({
			pathname,
			options: optionsInput,
			extraChecks,
			getToken
		});
		const headers = createPutHeaders(allowedOptions, options);
		return completeMultipartUpload$1({
			uploadId: options.uploadId,
			key: options.key,
			pathname,
			headers,
			options,
			parts
		});
	};
}
async function completeMultipartUpload$1({ uploadId, key, pathname, parts, headers, options }) {
	const params = new URLSearchParams({ pathname });
	try {
		const response = await requestApi(`/mpu?${params.toString()}`, {
			method: "POST",
			headers: {
				...headers,
				"content-type": "application/json",
				"x-mpu-action": "complete",
				"x-mpu-upload-id": uploadId,
				"x-mpu-key": encodeURIComponent(key)
			},
			body: JSON.stringify(parts),
			signal: options.abortSignal
		}, options);
		debug("mpu: complete", response);
		return toPutBlobResult(response);
	} catch (error) {
		if (error instanceof TypeError && (error.message === "Failed to fetch" || error.message === "fetch failed")) throw new BlobServiceNotAvailable();
		else throw error;
	}
}
function createCreateMultipartUploadMethod({ allowedOptions, getToken, extraChecks }) {
	return async (pathname, optionsInput) => {
		const options = await createPutOptions({
			pathname,
			options: optionsInput,
			extraChecks,
			getToken
		});
		const createMultipartUploadResponse = await createMultipartUpload$1(pathname, createPutHeaders(allowedOptions, options), options);
		return {
			key: createMultipartUploadResponse.key,
			uploadId: createMultipartUploadResponse.uploadId
		};
	};
}
async function createMultipartUpload$1(pathname, headers, options) {
	debug("mpu: create", "pathname:", pathname);
	const params = new URLSearchParams({ pathname });
	try {
		const response = await requestApi(`/mpu?${params.toString()}`, {
			method: "POST",
			headers: {
				...headers,
				"x-mpu-action": "create"
			},
			signal: options.abortSignal
		}, options);
		debug("mpu: create", response);
		return response;
	} catch (error) {
		if (error instanceof TypeError && (error.message === "Failed to fetch" || error.message === "fetch failed")) throw new BlobServiceNotAvailable();
		throw error;
	}
}
function throttle(fn, wait) {
	let timeoutId;
	let lastCallTime = -1e400;
	function throttled(...args) {
		clearTimeout(timeoutId);
		const now = Date.now();
		const delayForNextCall = wait - (now - lastCallTime);
		if (delayForNextCall <= 0) {
			lastCallTime = now;
			timeoutId = void 0;
			fn.apply(this, args);
		} else timeoutId = setTimeout(() => {
			lastCallTime = Date.now();
			timeoutId = void 0;
			fn.apply(this, args);
		}, delayForNextCall);
	}
	throttled.cancel = () => {
		clearTimeout(timeoutId);
		timeoutId = void 0;
	};
	return throttled;
}
function createUploadPartMethod({ allowedOptions, getToken, extraChecks }) {
	return async (pathname, body, optionsInput) => {
		const options = await createPutOptions({
			pathname,
			options: optionsInput,
			extraChecks,
			getToken
		});
		const headers = createPutHeaders(allowedOptions, options);
		if (isPlainObject(body)) throw new BlobError("Body must be a string, buffer or stream. You sent a plain JavaScript object, double check what you're trying to upload.");
		return {
			etag: (await uploadPart$1({
				uploadId: options.uploadId,
				key: options.key,
				pathname,
				part: {
					blob: body,
					partNumber: options.partNumber
				},
				headers,
				options
			})).etag,
			partNumber: options.partNumber
		};
	};
}
async function uploadPart$1({ uploadId, key, pathname, headers, options, internalAbortController = new AbortController(), part }) {
	var _a2, _b2, _c;
	const responsePromise = requestApi(`/mpu?${new URLSearchParams({ pathname }).toString()}`, {
		signal: internalAbortController.signal,
		method: "POST",
		headers: {
			...headers,
			"x-mpu-action": "upload",
			"x-mpu-key": encodeURIComponent(key),
			"x-mpu-upload-id": uploadId,
			"x-mpu-part-number": part.partNumber.toString()
		},
		body: part.blob
	}, options);
	function handleAbort() {
		var _a3;
		internalAbortController.abort((_a3 = options.abortSignal) == null ? void 0 : _a3.reason);
	}
	if ((_a2 = options.abortSignal) == null ? void 0 : _a2.aborted) handleAbort();
	else (_b2 = options.abortSignal) == null || _b2.addEventListener("abort", handleAbort);
	const response = await responsePromise;
	(_c = options.abortSignal) == null || _c.removeEventListener("abort", handleAbort);
	return response;
}
var maxConcurrentUploads = typeof window !== "undefined" ? 6 : 8;
var partSizeInBytes = 8388608;
var maxBytesInMemory = maxConcurrentUploads * partSizeInBytes * 2;
function uploadAllParts({ uploadId, key, pathname, stream, headers, options, totalToLoad }) {
	debug("mpu: upload init", "key:", key);
	const internalAbortController = new AbortController();
	return new Promise((resolve, reject) => {
		const partsToUpload = [];
		const completedParts = [];
		const reader = stream.getReader();
		let activeUploads = 0;
		let reading = false;
		let currentPartNumber = 1;
		let rejected = false;
		let currentBytesInMemory = 0;
		let doneReading = false;
		let bytesSent = 0;
		let arrayBuffers = [];
		let currentPartBytesRead = 0;
		let onUploadProgress;
		const totalLoadedPerPartNumber = {};
		if (options.onUploadProgress) onUploadProgress = throttle(() => {
			var _a2;
			const loaded = Object.values(totalLoadedPerPartNumber).reduce((acc, cur) => {
				return acc + cur;
			}, 0);
			const total = totalToLoad || loaded;
			const percentage = totalToLoad > 0 ? Number(((loaded / totalToLoad || loaded) * 100).toFixed(2)) : 0;
			(_a2 = options.onUploadProgress) == null || _a2.call(options, {
				loaded,
				total,
				percentage
			});
		}, 150);
		read().catch(cancel);
		async function read() {
			debug("mpu: upload read start", "activeUploads:", activeUploads, "currentBytesInMemory:", `${currentBytesInMemory}/${maxBytesInMemory}`, "bytesSent:", bytesSent);
			reading = true;
			while (currentBytesInMemory < maxBytesInMemory && !rejected) try {
				const { value, done } = await reader.read();
				if (done) {
					doneReading = true;
					debug("mpu: upload read consumed the whole stream");
					if (arrayBuffers.length > 0) {
						partsToUpload.push({
							partNumber: currentPartNumber++,
							blob: new Blob(arrayBuffers, { type: "application/octet-stream" })
						});
						sendParts();
					} else if (activeUploads === 0) {
						reader.releaseLock();
						resolve(completedParts);
					}
					reading = false;
					return;
				}
				currentBytesInMemory += value.byteLength;
				let valueOffset = 0;
				while (valueOffset < value.byteLength) {
					const remainingPartSize = partSizeInBytes - currentPartBytesRead;
					const endOffset = Math.min(valueOffset + remainingPartSize, value.byteLength);
					const chunk = value.slice(valueOffset, endOffset);
					arrayBuffers.push(chunk);
					currentPartBytesRead += chunk.byteLength;
					valueOffset = endOffset;
					if (currentPartBytesRead === partSizeInBytes) {
						partsToUpload.push({
							partNumber: currentPartNumber++,
							blob: new Blob(arrayBuffers, { type: "application/octet-stream" })
						});
						arrayBuffers = [];
						currentPartBytesRead = 0;
						sendParts();
					}
				}
			} catch (error) {
				cancel(error);
			}
			debug("mpu: upload read end", "activeUploads:", activeUploads, "currentBytesInMemory:", `${currentBytesInMemory}/${maxBytesInMemory}`, "bytesSent:", bytesSent);
			reading = false;
		}
		async function sendPart(part) {
			activeUploads++;
			debug("mpu: upload send part start", "partNumber:", part.partNumber, "size:", part.blob.size, "activeUploads:", activeUploads, "currentBytesInMemory:", `${currentBytesInMemory}/${maxBytesInMemory}`, "bytesSent:", bytesSent);
			try {
				const uploadProgressForPart = options.onUploadProgress ? (event) => {
					totalLoadedPerPartNumber[part.partNumber] = event.loaded;
					if (onUploadProgress) onUploadProgress();
				} : void 0;
				const completedPart = await uploadPart$1({
					uploadId,
					key,
					pathname,
					headers,
					options: {
						...options,
						onUploadProgress: uploadProgressForPart
					},
					internalAbortController,
					part
				});
				debug("mpu: upload send part end", "partNumber:", part.partNumber, "activeUploads", activeUploads, "currentBytesInMemory:", `${currentBytesInMemory}/${maxBytesInMemory}`, "bytesSent:", bytesSent);
				if (rejected) return;
				completedParts.push({
					partNumber: part.partNumber,
					etag: completedPart.etag
				});
				currentBytesInMemory -= part.blob.size;
				activeUploads--;
				bytesSent += part.blob.size;
				if (partsToUpload.length > 0) sendParts();
				if (doneReading) {
					if (activeUploads === 0) {
						reader.releaseLock();
						resolve(completedParts);
					}
					return;
				}
				if (!reading) read().catch(cancel);
			} catch (error) {
				cancel(error);
			}
		}
		function sendParts() {
			if (rejected) return;
			debug("send parts", "activeUploads", activeUploads, "partsToUpload", partsToUpload.length);
			while (activeUploads < maxConcurrentUploads && partsToUpload.length > 0) {
				const partToSend = partsToUpload.shift();
				if (partToSend) sendPart(partToSend);
			}
		}
		function cancel(error) {
			if (rejected) return;
			rejected = true;
			onUploadProgress?.cancel();
			internalAbortController.abort();
			reader.releaseLock();
			if (error instanceof TypeError && (error.message === "Failed to fetch" || error.message === "fetch failed")) reject(new BlobServiceNotAvailable());
			else reject(error);
		}
	});
}
function createCreateMultipartUploaderMethod({ allowedOptions, getToken, extraChecks }) {
	return async (pathname, optionsInput) => {
		const options = await createPutOptions({
			pathname,
			options: optionsInput,
			extraChecks,
			getToken
		});
		const headers = createPutHeaders(allowedOptions, options);
		const createMultipartUploadResponse = await createMultipartUpload$1(pathname, headers, options);
		return {
			key: createMultipartUploadResponse.key,
			uploadId: createMultipartUploadResponse.uploadId,
			async uploadPart(partNumber, body) {
				if (isPlainObject(body)) throw new BlobError("Body must be a string, buffer or stream. You sent a plain JavaScript object, double check what you're trying to upload.");
				return {
					etag: (await uploadPart$1({
						uploadId: createMultipartUploadResponse.uploadId,
						key: createMultipartUploadResponse.key,
						pathname,
						part: {
							partNumber,
							blob: body
						},
						headers,
						options
					})).etag,
					partNumber
				};
			},
			async complete(parts) {
				return completeMultipartUpload$1({
					uploadId: createMultipartUploadResponse.uploadId,
					key: createMultipartUploadResponse.key,
					pathname,
					parts,
					headers,
					options
				});
			}
		};
	};
}
async function uncontrolledMultipartUpload(pathname, body, headers, options) {
	debug("mpu: init", "pathname:", pathname, "headers:", headers);
	const optionsWithoutOnUploadProgress = {
		...options,
		onUploadProgress: void 0
	};
	if (options.maximumSizeInBytes !== void 0 && !isStream(body) && computeBodyLength(body) > options.maximumSizeInBytes) throw new BlobError(`Body size of ${computeBodyLength(body)} bytes exceeds the maximum allowed size of ${options.maximumSizeInBytes} bytes`);
	const createMultipartUploadResponse = await createMultipartUpload$1(pathname, headers, optionsWithoutOnUploadProgress);
	const totalToLoad = computeBodyLength(body);
	const stream = await toReadableStream(body);
	const parts = await uploadAllParts({
		uploadId: createMultipartUploadResponse.uploadId,
		key: createMultipartUploadResponse.key,
		pathname,
		stream,
		headers,
		options,
		totalToLoad
	});
	return await completeMultipartUpload$1({
		uploadId: createMultipartUploadResponse.uploadId,
		key: createMultipartUploadResponse.key,
		pathname,
		parts,
		headers,
		options: optionsWithoutOnUploadProgress
	});
}
function createPutMethod({ allowedOptions, getToken, getPresignedUrlPayload, extraChecks }) {
	return async function put(pathname, body, optionsInput) {
		var _a2;
		if (!body) throw new BlobError("body is required");
		if (isPlainObject(body)) throw new BlobError("Body must be a string, buffer or stream. You sent a plain JavaScript object, double check what you're trying to upload.");
		const options = await createPutOptions({
			pathname,
			options: optionsInput,
			extraChecks,
			getToken
		});
		const presignedUrlPayload = await (getPresignedUrlPayload == null ? void 0 : getPresignedUrlPayload(pathname, options));
		const optionsWithPresignedUrlPayload = {
			...options,
			presignedUrlPayload
		};
		const headers = createPutHeaders(allowedOptions, options);
		if (options.optimizeImage) {
			if (options.multipart === true) throw new BlobError("optimizeImage cannot be combined with multipart uploads");
			validateOptimizeImageSourceContentType((_a2 = options.contentType) != null ? _a2 : typeof Blob !== "undefined" && body instanceof Blob ? body.type : void 0);
			const params2 = new URLSearchParams({ pathname });
			addOptimizeImageParams(params2, options.optimizeImage);
			return toPutBlobResult(await requestApi(`/put-optimized?${params2.toString()}`, {
				method: "POST",
				body,
				headers,
				signal: options.abortSignal
			}, optionsWithPresignedUrlPayload));
		}
		if (options.multipart === true) return uncontrolledMultipartUpload(pathname, body, headers, optionsWithPresignedUrlPayload);
		const onUploadProgress = options.onUploadProgress ? throttle(options.onUploadProgress, 100) : void 0;
		const params = new URLSearchParams({ pathname });
		try {
			return toPutBlobResult(await requestApi(`/?${params.toString()}`, {
				method: "PUT",
				body,
				headers,
				signal: options.abortSignal
			}, {
				...optionsWithPresignedUrlPayload,
				onUploadProgress
			}));
		} catch (error) {
			onUploadProgress?.cancel();
			throw error;
		}
	};
}
new TextEncoder();
function extractPathnameFromUrl(url) {
	try {
		return new URL(url).pathname.slice(1);
	} catch {
		return url;
	}
}
async function get(urlOrPathname, options) {
	if (!urlOrPathname) throw new BlobError("url or pathname is required");
	if (!options) throw new BlobError("missing options, see usage");
	if (options.access !== "public" && options.access !== "private") throw new BlobError("access must be \"private\" or \"public\", see https://vercel.com/docs/vercel-blob");
	const auth = await resolveBlobAuth(options);
	if (auth.kind === "presigned") throw new BlobError("Presigned URLs are not supported for the get method");
	let blobUrl;
	let pathname;
	const access = options.access;
	if (isUrl(urlOrPathname)) {
		blobUrl = urlOrPathname;
		pathname = extractPathnameFromUrl(urlOrPathname);
		try {
			if (!isAllowedBlobUrl(new URL(blobUrl))) throw new BlobError("Invalid URL: the URL does not point to a Vercel Blob store. Use a pathname instead, see https://vercel.com/docs/vercel-blob");
		} catch (error) {
			if (error instanceof BlobError) throw error;
			throw new BlobError("Invalid URL: unable to parse the provided URL");
		}
	} else {
		if (!auth.storeId) throw new BlobError("Invalid token: unable to extract store ID");
		pathname = urlOrPathname;
		blobUrl = constructBlobUrl(auth.storeId, pathname, access);
	}
	const requestHeaders = new Headers();
	if (options.ifNoneMatch) requestHeaders.set("If-None-Match", options.ifNoneMatch);
	requestHeaders.set("authorization", `Bearer ${auth.token}`);
	if (options.headers) new Headers(options.headers).forEach((value, key) => {
		requestHeaders.set(key, value);
	});
	let fetchUrl = blobUrl;
	if (options.useCache === false && access === "private") {
		const url = new URL(blobUrl);
		url.searchParams.set("cache", "0");
		fetchUrl = url.toString();
	}
	const response = await fetch(fetchUrl, {
		method: "GET",
		headers: requestHeaders,
		signal: options.abortSignal
	});
	if (response.status === 304) {
		const downloadUrlObj = new URL(blobUrl);
		downloadUrlObj.searchParams.set("download", "1");
		const lastModified2 = response.headers.get("last-modified");
		return {
			statusCode: 304,
			stream: null,
			headers: response.headers,
			blob: {
				url: blobUrl,
				downloadUrl: downloadUrlObj.toString(),
				pathname,
				contentType: null,
				contentDisposition: response.headers.get("content-disposition") || "",
				cacheControl: response.headers.get("cache-control") || "",
				size: null,
				uploadedAt: lastModified2 ? new Date(lastModified2) : /* @__PURE__ */ new Date(),
				etag: response.headers.get("etag") || ""
			}
		};
	}
	if (response.status === 404) return null;
	if (!response.ok) throw new BlobError(`Failed to fetch blob: ${response.status} ${response.statusText}`);
	const stream = response.body;
	if (!stream) throw new BlobError("Response body is null");
	const contentLength = response.headers.get("content-length");
	const lastModified = response.headers.get("last-modified");
	const downloadUrl = new URL(blobUrl);
	downloadUrl.searchParams.set("download", "1");
	return {
		statusCode: 200,
		stream,
		headers: response.headers,
		blob: {
			url: blobUrl,
			downloadUrl: downloadUrl.toString(),
			pathname,
			contentType: response.headers.get("content-type") || "application/octet-stream",
			contentDisposition: response.headers.get("content-disposition") || "",
			cacheControl: response.headers.get("cache-control") || "",
			size: contentLength ? parseInt(contentLength, 10) : 0,
			uploadedAt: lastModified ? new Date(lastModified) : /* @__PURE__ */ new Date(),
			etag: response.headers.get("etag") || ""
		}
	};
}
var put = createPutMethod({ allowedOptions: [
	"cacheControlMaxAge",
	"addRandomSuffix",
	"allowOverwrite",
	"contentType",
	"ifMatch",
	"ttlDays"
] });
createCreateMultipartUploadMethod({ allowedOptions: [
	"cacheControlMaxAge",
	"addRandomSuffix",
	"allowOverwrite",
	"contentType",
	"ifMatch",
	"ttlDays"
] });
createCreateMultipartUploaderMethod({ allowedOptions: [
	"cacheControlMaxAge",
	"addRandomSuffix",
	"allowOverwrite",
	"contentType",
	"ifMatch",
	"ttlDays"
] });
createUploadPartMethod({ allowedOptions: [
	"cacheControlMaxAge",
	"addRandomSuffix",
	"allowOverwrite",
	"contentType"
] });
createCompleteMultipartUploadMethod({ allowedOptions: [
	"cacheControlMaxAge",
	"addRandomSuffix",
	"allowOverwrite",
	"contentType"
] });
export { BlobError, BlobPreconditionFailedError, get, put };
