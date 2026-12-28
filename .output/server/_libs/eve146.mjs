import { expectFunction, expectObjectRecord, expectOnlyKnownKeys } from "./eve11.mjs";
import { isErrnoCode, isObject } from "./eve19.mjs";
import { parseJsonValue } from "./eve25.mjs";
import { definedFields } from "./eve35.mjs";
import { extractVercelConnectMetadata, normalizeAuthorizationSpec } from "./eve37.mjs";
import { isEveDevEnvironment } from "./eve80.mjs";
import { isLoopbackHostname, isReservedIpAddress } from "./eve81.mjs";
import { connectionDefinitionKey, registerDefinitionSource } from "./eve86.mjs";
import { assertDynamicSentinelKeys, dynamicEvaluate, isDynamicSentinel } from "./eve87.mjs";
import { eveNamespaceReservation } from "./eve95.mjs";
import { e } from "./eve149.mjs";
import { createRequire } from "node:module";
import n, { delimiter, join } from "node:path";
import { createHash } from "node:crypto";
import { mkdir, readFile, realpath, rm, stat } from "node:fs/promises";
import { homedir } from "node:os";
import { execFile, spawn } from "node:child_process";
import { setTimeout as setTimeout$1 } from "node:timers/promises";
import { promisify } from "node:util";
const MODEL_HELPERS = {
	chatgpt: {
		module: `eve/models/openai`,
		prefix: `chatgpt/`,
		defaultModel: `gpt-6-luna-fast`,
		provider: `codex`
	},
	openai: {
		module: `eve/models/openai`,
		prefix: `openai-api/`,
		defaultModel: `gpt-6-luna-fast`,
		provider: `openai`
	},
	anthropic: {
		module: `eve/models/anthropic`,
		prefix: `anthropic-api/`,
		defaultModel: `claude-sonnet-5`,
		provider: `anthropic`
	}
};
const GATEWAY_ERROR_MARKER = Symbol.for(`vercel.ai.gateway.error`);
const MISSING_MODEL_CREDENTIAL_MARKER = Symbol.for(`eve.modelAuth.missingCredential`);
function markMissingModelCredential(e) {
	return Object.assign(e, { [MISSING_MODEL_CREDENTIAL_MARKER]: !0 });
}
function isMissingModelCredentialError(e) {
	return typeof e == `object` && !!e && Reflect.get(e, MISSING_MODEL_CREDENTIAL_MARKER) === !0;
}
function createGatewayMissingCredentialsError() {
	let e = Error(`AI Gateway authentication failed: no credentials are available. Run /login to connect AI Gateway.`);
	return e.name = `GatewayAuthenticationError`, Object.assign(e, {
		type: `authentication_error`,
		statusCode: 401,
		isRetryable: !1,
		[GATEWAY_ERROR_MARKER]: !0,
		[MISSING_MODEL_CREDENTIAL_MARKER]: !0
	});
}
function r(e, t = `ERR_SECRETS_STORE`) {
	return Object.assign(Error(e), { code: t });
}
function i(t, n, { input: i = ``, timeout: a = 6e4, maxOutput: o = 1048576 } = {}) {
	return new Promise((s, c) => {
		let l;
		try {
			l = spawn(t, n, {
				shell: !1,
				windowsHide: !0,
				stdio: [
					`pipe`,
					`pipe`,
					`pipe`
				],
				cwd: void 0
			});
		} catch {
			c(r(`Could not start the OS credential tool.`, `ERR_SECRETS_UNAVAILABLE`));
			return;
		}
		let u = [], d = [], f = 0, p, m, h = !1, g = (e, t) => {
			if (!h) {
				h = !0, clearTimeout(v);
				for (let e of [...u, ...d]) e.fill(0);
				u.length = d.length = 0, e ? c(e) : s(t);
			}
		}, _ = (e) => {
			p ??= e, l.kill(`SIGKILL`), l.stdin.destroy(), l.stdout.destroy(), l.stderr.destroy(), g(p);
		}, v = setTimeout(() => _(r(`The OS credential tool timed out. Unlock your credential store and retry.`, `ERR_SECRETS_TIMEOUT`)), a);
		for (let [e, t] of [[l.stdout, u], [l.stderr, d]]) e.on(`data`, (e) => {
			h ? e.fill(0) : (f += e.length) > o ? (e.fill(0), _(r(`The OS credential tool exceeded its output limit.`, `ERR_SECRETS_OUTPUT_LIMIT`))) : t.push(e);
		}), e.on(`error`, () => _(r(`Could not read the OS credential tool response.`)));
		l.on(`error`, (e) => {
			let t = e.code === `EACCES` || e.code === `EPERM` ? `ERR_SECRETS_ACCESS_DENIED` : `ERR_SECRETS_UNAVAILABLE`;
			g(r(`Could not start the OS credential tool. Check its installation and permissions.`, t));
		}), l.stdin.on(`error`, () => {
			m = r(`Could not send input to the OS credential tool.`);
		}), l.on(`close`, (e, t) => {
			if (h) return;
			if (t !== null || !Number.isInteger(e)) {
				g(r(`The OS credential tool terminated unexpectedly.`));
				return;
			}
			if (e === 0 && m) {
				g(m);
				return;
			}
			let n = Buffer.concat(u), i = Buffer.concat(d), a = {
				code: e,
				stdout: n.toString(`utf8`),
				stderr: i.toString(`utf8`)
			};
			n.fill(0), i.fill(0), g(void 0, a);
		}), l.stdin.end(i);
	});
}
const a = `/usr/bin/security`, o = `secrets:v1:`, s = (e) => o + Buffer.from(e, `utf8`).toString(`base64`), c = (e) => `"` + e.replaceAll(`\\`, `\\\\`).replaceAll(`"`, `\\"`) + `"`, l = `macOS Keychain operation failed. Check Keychain access and unlock your login keychain.`;
function u({ run: e = i, keychain: t = `login.keychain-db` } = {}) {
	if (/[\r\n\0]/u.test(t)) throw TypeError(`Invalid keychain path.`);
	let n = (e, t) => [
		`-s`,
		s(e),
		`-a`,
		s(t)
	];
	function u(e, t = !1) {
		if (t && e.code === 44) return !1;
		if (e.code !== 0) {
			let t = e.code === 36 || e.code === 128 ? `ERR_SECRETS_ACCESS_DENIED` : `ERR_SECRETS_STORE`;
			throw r(l, t);
		}
		return !0;
	}
	let d = async () => u(await e(a, [
		`-q`,
		`show-keychain-info`,
		t
	]));
	return {
		async get(i, s) {
			await d();
			let c = await e(a, [
				`-q`,
				`find-generic-password`,
				...n(i, s),
				`-w`,
				t
			]);
			if (!u(c, !0)) return null;
			let f = c.stdout.replace(/\n$/u, ``);
			if (!f.startsWith(o)) throw r(l);
			let p = f.slice(11), m = Buffer.from(p, `base64`), h = m.toString(`utf8`);
			if (m.length > 2560 || m.toString(`base64`) !== p || !Buffer.from(h, `utf8`).equals(m)) throw r(l);
			return h;
		},
		async set(i, o, f) {
			let p = [
				`add-generic-password`,
				`-U`,
				...n(i, o),
				`-w`,
				s(f),
				t
			].map(c).join(` `) + `
`;
			if (Buffer.byteLength(p) >= 4096) throw RangeError(`The combined service, name, and value exceed the macOS command limit.`);
			await d();
			let m = await e(a, [`-q`, `-i`], { input: p });
			if (u(m), m.stderr !== `` || m.stdout !== ``) throw r(l);
		},
		async delete(r, i) {
			return await d(), u(await e(a, [
				`-q`,
				`delete-generic-password`,
				...n(r, i),
				t
			]), !0);
		}
	};
}
const d = `Linux credential operation failed; ensure /usr/bin/secret-tool and an unlocked Secret Service session are available`, f = `secrets:v1:`, p = /* @__PURE__ */ new Set([
	`ERR_SECRETS_UNAVAILABLE`,
	`ERR_SECRETS_TIMEOUT`,
	`ERR_SECRETS_OUTPUT_LIMIT`,
	`ERR_SECRETS_STORE`,
	`ERR_SECRETS_ACCESS_DENIED`
]);
function m(e) {
	return f + Buffer.from(e, `utf8`).toString(`base64`);
}
function h(e) {
	if (!e.startsWith(f) || e.length > 3427) throw r(d);
	let t = e.slice(11), n = Buffer.from(t, `base64`), i = n.toString(`utf8`);
	if (n.length > 2560 || n.toString(`base64`) !== t || !Buffer.from(i, `utf8`).equals(n)) throw r(d);
	return i;
}
function g({ run: e = i } = {}) {
	async function t(t, n, i, a) {
		let o = [
			`application`,
			`secrets`,
			`service`,
			m(n),
			`name`,
			m(i)
		], s;
		try {
			s = await e(`/usr/bin/secret-tool`, [
				t,
				...t === `store` ? [`--label=secrets`] : t === `search` ? [`--all`, `--unlock`] : [],
				`--`,
				...o
			], { input: t === `store` ? m(a) : `` });
		} catch (e) {
			let t = p.has(e?.code) ? e.code : e?.code === `ENOENT` ? `ERR_SECRETS_UNAVAILABLE` : e?.code === `EACCES` || e?.code === `EPERM` ? `ERR_SECRETS_ACCESS_DENIED` : `ERR_SECRETS_STORE`;
			throw r(d, t);
		}
		if (!s || !Number.isInteger(s.code) || typeof s.stdout != `string` || typeof s.stderr != `string` || s.code !== 0) throw r(d);
		if (t === `search`) {
			let e = new Set([
				0,
				2,
				4
			].map((e) => `attribute.${o[e]} = ${o[e + 1]}
`));
			if ((s.stderr.match(/[^\n]*\n|[^\n]+$/g) ?? []).some((t) => !e.has(t))) throw r(d);
			if (s.stdout === `` && s.stderr === ``) return !1;
			let t = /\[[^\r\n\]]+\]\nlabel = [^\r\n]*\nsecret = (secrets:v1:[A-Za-z0-9+/=]*)\ncreated = [^\r\n]*\nmodified = [^\r\n]*\n(?:schema = [^\r\n]*\n)?/gy, n = 0, i;
			for (; (i = t.exec(s.stdout)) !== null;) h(i[1]), n = t.lastIndex;
			if (n === 0 || n !== s.stdout.length) throw r(d);
			return !0;
		}
		if (s.stderr !== `` || t !== `lookup` && s.stdout !== ``) throw r(d);
		return t !== `lookup` || h(s.stdout);
	}
	return {
		async get(e, n) {
			return await t(`search`, e, n) ? t(`lookup`, e, n) : null;
		},
		async set(e, n, r) {
			await t(`store`, e, n, r);
		},
		async delete(e, n) {
			if (!await t(`search`, e, n)) return !1;
			if (await t(`clear`, e, n), await t(`search`, e, n)) throw r(d);
			return !0;
		}
	};
}
const _ = new URL("../assets/windows-DpVyGf8j.ps1", import.meta.url), v = `Windows credential operation failed`, y = /* @__PURE__ */ new Set([
	`ERR_SECRETS_UNAVAILABLE`,
	`ERR_SECRETS_TIMEOUT`,
	`ERR_SECRETS_OUTPUT_LIMIT`,
	`ERR_SECRETS_STORE`,
	`ERR_SECRETS_ACCESS_DENIED`
]);
function b({ run: e = i } = {}) {
	let a;
	async function o(i, o, s, c) {
		let l = process.env.SystemRoot ?? process.env.SYSTEMROOT;
		if (typeof l != `string` || !/^[a-z]:\\/i.test(l) || l.includes(`\0`)) throw r(`Windows PowerShell is unavailable`, `ERR_SECRETS_UNAVAILABLE`);
		let u = n.win32.join(l, `System32`, `WindowsPowerShell`, `v1.0`, `powershell.exe`), d, f;
		try {
			a ??= readFile(_, `utf8`).then((e) => Buffer.from(e, `utf16le`).toString(`base64`)), d = await e(u, [
				`-NoLogo`,
				`-NoProfile`,
				`-NonInteractive`,
				`-InputFormat`,
				`Text`,
				`-OutputFormat`,
				`Text`,
				`-EncodedCommand`,
				await a
			], { input: JSON.stringify({
				operation: i,
				service: o,
				name: s,
				...i === `set` ? { value: c } : {}
			}) });
		} catch (e) {
			throw r(v, y.has(e?.code) ? e.code : `ERR_SECRETS_STORE`);
		}
		try {
			if (!d || !Number.isInteger(d.code) || typeof d.stdout != `string` || !(f = JSON.parse(d.stdout)) || typeof f != `object` || Array.isArray(f) || Object.keys(f).length !== 1) throw null;
		} catch {
			throw r(v);
		}
		if (d.code !== 0) {
			if (f.error === 1168 && i !== `set`) return i === `get` && null;
			let e = f.error === 5 ? `ERR_SECRETS_ACCESS_DENIED` : f.error === 1312 || f.error === 50 || f.error === `ERR_SECRETS_UNAVAILABLE` ? `ERR_SECRETS_UNAVAILABLE` : `ERR_SECRETS_STORE`;
			throw r(v, e);
		}
		if (d.stderr !== `` || !Object.hasOwn(f, `value`)) throw r(v);
		if (i === `get`) {
			if (f.value !== null && (typeof f.value != `string` || !f.value.isWellFormed() || Buffer.byteLength(f.value, `utf8`) > 2560)) throw r(v);
			return f.value;
		}
		if (i === `delete` && typeof f.value == `boolean`) return f.value;
		if (i !== `set` || f.value !== !0) throw r(v);
	}
	return {
		get: (e, t) => o(`get`, e, t),
		set: (e, t, n) => o(`set`, e, t, n),
		delete: (e, t) => o(`delete`, e, t)
	};
}
function x(e, t, n) {
	if (typeof e != `string`) throw TypeError(`${t} must be a string.`);
	if (!e.isWellFormed()) throw TypeError(`${t} must contain valid Unicode.`);
	if (t !== `value` && e.length === 0) throw TypeError(`${t} must not be empty.`);
	if (Buffer.byteLength(e, `utf8`) > n) throw RangeError(`${t} must not exceed ${n} UTF-8 bytes.`);
	return e;
}
function S(e, t) {
	let n = e[0] !== null && typeof e[0] == `object` && !Array.isArray(e[0]);
	if (e.length !== (n ? 1 : t ? 3 : 2)) throw TypeError(`Expected an options object or service, name` + (t ? `, value.` : `.`));
	let r = n ? e[0] : {
		service: e[0],
		name: e[1],
		value: e[2]
	};
	return [
		x(r.service, `service`, 256),
		x(r.name, `name`, 256),
		...t ? [x(r.value, `value`, 2560)] : []
	];
}
function C() {
	switch (process.platform) {
		case `darwin`: return u();
		case `linux`: return g();
		case `win32`: return b();
		default: throw r(`Native secret storage is supported on macOS, Linux, and Windows.`, `ERR_SECRETS_UNSUPPORTED`);
	}
}
const w = function(e = C) {
	let t, n = () => t ??= e();
	return Object.freeze({
		async get(...e) {
			let t = S(e, !1);
			return n().get(...t);
		},
		async set(...e) {
			let t = S(e, !0);
			await n().set(...t);
		},
		async delete(...e) {
			let t = S(e, !1);
			return n().delete(...t);
		}
	});
}();
async function readModelSecret(e) {
	try {
		let t = await w.get({
			service: `eve`,
			name: e
		});
		if (t !== null && Buffer.byteLength(t) > 2560) throw Error();
		return t ?? void 0;
	} catch {
		throw Error(`Cannot read the OS secret store. Unlock it and retry /login.`);
	}
}
async function writeModelSecret(e, t) {
	try {
		if (Buffer.byteLength(t) > 2560) throw Error();
		await w.set({
			service: `eve`,
			name: e,
			value: t
		});
	} catch {
		throw Error(`Cannot save to the OS secret store. Unlock it and retry /login.`);
	}
}
let cachedVercelSession;
let cachedVercelSessionClientId;
async function writeVercelSession(e, t) {
	let { accessToken: n, expiresAt: r, ...i } = e;
	await writeModelSecret(`vercel`, JSON.stringify({
		clientId: t,
		...i
	})), cachedVercelSession = e, cachedVercelSessionClientId = t;
}
async function readVercelSession(e) {
	let t = await readModelSecret(`vercel`);
	if (t === void 0) return;
	let n;
	try {
		n = JSON.parse(t);
	} catch {
		throw Error(`Saved Vercel login is invalid. Run /login to sign in again.`);
	}
	if (isObject(n) && n.clientId === e) {
		if (typeof n.refreshToken != `string` || typeof n.teamId != `string` || typeof n.teamName != `string`) throw Error(`Saved Vercel login is invalid. Run /login to sign in again.`);
		return {
			accessToken: cachedVercelSessionClientId === e && cachedVercelSession?.refreshToken === n.refreshToken ? cachedVercelSession.accessToken : ``,
			refreshToken: n.refreshToken,
			expiresAt: cachedVercelSessionClientId === e && cachedVercelSession?.refreshToken === n.refreshToken ? cachedVercelSession.expiresAt : 0,
			teamId: n.teamId,
			teamName: n.teamName
		};
	}
}
function modelKeySecretName(e) {
	return e === `ai-gateway-key` ? e : `${e}-key`;
}
const KEY_ENV = {
	openai: `OPENAI_API_KEY`,
	anthropic: `ANTHROPIC_API_KEY`,
	"ai-gateway-key": `AI_GATEWAY_API_KEY`
};
async function resolveModelApiKey(e) {
	let t = process.env[KEY_ENV[e]];
	let n = isEveDevEnvironment() && process.env["EVE_MODEL_CONNECTION"] === e ? process.env.EVE_MODEL_KEY_SOURCE : void 0;
	if (t?.trim() && n !== `secret`) return t;
	if (isEveDevEnvironment() && n !== `environment`) {
		let t = await readModelSecret(modelKeySecretName(e));
		if (t) return t;
	}
	throw markMissingModelCredential(Error(n === `secret` ? `The selected saved API key is unavailable. Run /login to reconnect.` : `Set ${KEY_ENV[e]}${isEveDevEnvironment() ? ` or connect with /login` : ` in the server environment`}.`));
}
async function authJson(e, t = {}, n = 256e3, r = 15e3) {
	let i = AbortSignal.timeout(r);
	let a = await fetch(e, {
		...t,
		redirect: `error`,
		signal: t.signal ? AbortSignal.any([t.signal, i]) : i
	});
	let o = a.body?.getReader();
	let s = ``;
	let c = new TextDecoder();
	if (o) try {
		let e = 0;
		for (;;) {
			let t = await o.read();
			if (t.done) break;
			if ((e += t.value.byteLength) > n) throw Error(`Authentication response was too large. Retry /login.`);
			s += c.decode(t.value, { stream: !0 });
		}
		s += c.decode();
	} finally {
		await o.cancel();
	}
	let l;
	try {
		l = JSON.parse(s);
	} catch {
		throw Error(`The provider returned an invalid authentication response. Retry /login.`);
	}
	if (!isObject(l)) throw Error(`The provider returned an invalid authentication response. Retry /login.`);
	if (!a.ok && typeof l.error != `string`) throw Error(`Authentication failed (${a.status}). Retry /login.`);
	return l;
}
async function vercelOAuthEndpoints(e) {
	let t = await authJson(`https://vercel.com/.well-known/openid-configuration`, { signal: e });
	let endpoint = (e) => {
		let t = typeof e == `string` ? URL.parse(e) : null;
		if (!t || ![`https://vercel.com`, `https://api.vercel.com`].includes(t.origin) || t.username || t.password) throw Error(`Vercel returned an unexpected OAuth endpoint. Retry /login.`);
		return t.href;
	};
	return {
		device: endpoint(t.device_authorization_endpoint),
		token: endpoint(t.token_endpoint)
	};
}
function sessionFromToken(e, t) {
	if (typeof e.error == `string`) throw Error(`Vercel login expired. Retry /login.`);
	if (typeof e.access_token != `string` || typeof e.expires_in != `number` || !Number.isFinite(e.expires_in) || e.expires_in <= 0) throw Error(`Vercel did not return a usable token. Retry /login.`);
	let n = typeof e.refresh_token == `string` ? e.refresh_token : t?.refreshToken;
	if (!n) throw Error(`Vercel did not return a refresh token. Retry /login.`);
	return {
		accessToken: e.access_token,
		refreshToken: n,
		expiresAt: Date.now() + e.expires_in * 1e3,
		teamId: t?.teamId ?? ``,
		teamName: t?.teamName ?? ``
	};
}
async function resolveVercelSession(e) {
	let t = await readVercelSession("cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp");
	if (!t) throw markMissingModelCredential(Error(`Sign in to Vercel with /login.`));
	if (t.expiresAt > Date.now() + 6e4 && t.accessToken !== e) return t;
	let n = join(homedir(), `.eve`, `auth`);
	await mkdir(n, {
		recursive: !0,
		mode: 448
	});
	let r = join(n, `vercel-refresh.lock`);
	let i = Date.now() + 35e3;
	for (;;) try {
		await mkdir(r);
		break;
	} catch (e) {
		if (!isErrnoCode(e, `EEXIST`)) throw e;
		let t = await stat(r).catch(() => void 0);
		if (t && Date.now() - t.mtimeMs > 3e5) {
			await rm(r, {
				recursive: !0,
				force: !0
			});
			continue;
		}
		if (Date.now() > i) throw Error(`Vercel credentials are busy. Close other eve sessions and retry /login.`);
		await setTimeout$1(100);
	}
	try {
		if (!(t = await readVercelSession("cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp"))) throw markMissingModelCredential(Error(`Sign in to Vercel with /login.`));
		return t.expiresAt > Date.now() + 6e4 && t.accessToken !== e || (t = sessionFromToken(await authJson((await vercelOAuthEndpoints()).token, {
			method: `POST`,
			body: new URLSearchParams({
				client_id: "cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp",
				grant_type: `refresh_token`,
				refresh_token: t.refreshToken
			})
		}), t), await writeVercelSession(t, "cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp")), t;
	} finally {
		await rm(r, {
			recursive: !0,
			force: !0
		});
	}
}
function developmentModelBrokerAvailable() {
	return isEveDevEnvironment() && !!(process.env.EVE_DEV_CONTROL_URL && process.env["EVE_DEV_WORKFLOW_TRANSPORT_SECRET"]);
}
async function readDevelopmentModelCredential(e, t, n) {
	if (!developmentModelBrokerAvailable()) return;
	let r = new URL("/eve/v1/dev/internal/model-credential", process.env.EVE_DEV_CONTROL_URL);
	if (!isLoopbackHostname(r.hostname) || r.protocol !== `http:` || r.username || r.password) throw Error(`The local model connection is unavailable. Restart eve dev.`);
	r.searchParams.set(`provider`, e);
	let i = { ["x-eve-dev-workflow-transport"]: process.env["EVE_DEV_WORKFLOW_TRANSPORT_SECRET"] };
	t && (i["x-eve-model-rejected-token-sha256"] = createHash(`sha256`).update(t).digest(`hex`));
	let a = await authJson(r.href, {
		headers: i,
		signal: n
	}, 256e3, 75e3);
	if (typeof a.token != `string` || !a.token || ![
		`api-key`,
		`oauth`,
		`oidc`
	].includes(String(a.kind))) throw e === `gateway` && a.reason === `missing-credentials` ? createGatewayMissingCredentialsError() : Error(`The model connection is unavailable. Run /login to reconnect.`);
	return {
		kind: a.kind,
		token: a.token,
		...typeof a.teamId == `string` && { teamId: a.teamId },
		...typeof a.teamName == `string` && { teamName: a.teamName },
		...typeof a.accountId == `string` && { accountId: a.accountId },
		...typeof a.accountLabel == `string` && { accountLabel: a.accountLabel }
	};
}
async function readObject(e) {
	try {
		let t = await readFile(e, `utf8`);
		if (Buffer.byteLength(t) > 65536) return;
		let n = JSON.parse(t);
		return isObject(n) ? n : void 0;
	} catch {}
}
async function readCliConfiguration() {
	let e = homedir();
	let t = process.platform === `darwin` ? join(e, `Library`, `Application Support`) : process.platform === `win32` ? process.env.APPDATA ?? join(e, `AppData`, `Roaming`) : process.env.XDG_DATA_HOME ?? join(e, `.local`, `share`);
	for (let n of [
		join(t, `com.vercel.cli`),
		join(e, `.now`),
		join(t, `now`)
	]) {
		let e = await readObject(join(n, `config.json`));
		if (e !== void 0) return {
			directory: n,
			config: e,
			teamId: typeof e.currentTeam == `string` ? e.currentTeam : void 0
		};
	}
}
async function readVercelCliConnection() {
	let e = await readCliConfiguration();
	if (!e?.teamId) return;
	let t = await readCliToken(e);
	return t === void 0 ? void 0 : {
		token: t,
		teamId: e.teamId
	};
}
async function readCliToken(e) {
	if (process.env.VERCEL_TOKEN) return process.env.VERCEL_TOKEN;
	if (!e) return;
	let { directory: t, config: n } = e;
	let r = process.env.VERCEL_TOKEN_STORAGE ?? n.credStorage ?? `file`;
	let i = join(t, `auth.json`);
	let a;
	if (r === `file` && (a = await readObject(i)), !a && (r === `keyring` || r === `auto`)) {
		let e = `cli:${createHash(`sha256`).update(i).digest(`hex`).slice(0, 16)}`;
		try {
			let t = await readCliKeyring(e);
			let n = t && t.length <= 65536 ? JSON.parse(t) : void 0;
			isObject(n) && (a = n);
		} catch {
			if (r === `keyring`) return;
		}
		!a && r === `auto` && (a = await readObject(i));
	}
	if (typeof a?.token == `string` && a.token) return a.token;
}
async function refreshVercelCliConnection() {
	try {
		await promisify(execFile)(`vercel`, [`whoami`], {
			timeout: 15e3,
			maxBuffer: 65536,
			windowsHide: !0
		});
	} catch {
		throw Error(`Vercel CLI access expired. Run /login to reconnect.`);
	}
}
async function readCliKeyring(e) {
	for (let t of (process.env.PATH ?? ``).split(delimiter)) try {
		let n = await realpath(join(t, process.platform === `win32` ? `vercel.cmd` : `vercel`));
		let r = createRequire(n);
		process.platform === `win32` && (r = createRequire(r.resolve(`vercel/package.json`)));
		try {
			r = createRequire(r.resolve(`@vercel/cli-auth/package.json`));
		} catch {}
		return new (r("@napi-rs/keyring")).Entry(`com.vercel.vercel-cli`, e).getPassword() ?? void 0;
	} catch {}
}
const MISSING_VERCEL_OIDC_ERROR = /Unable to find project root directory|project\.json not found|No project specified|Expected a string-valued projectId property|No authentication found|No existing credentials found|Unable to find (?:a usable )?Vercel CLI|The Vercel OIDC token file is empty|Token refresh only supported in node server environments/i;
function rethrowMissingGatewayCredentials(e) {
	throw isMissingModelCredentialError(e) ? createGatewayMissingCredentialsError() : e;
}
async function resolveGatewayModelCredential(e$1) {
	let t = process.env["EVE_MODEL_CONNECTION"];
	if (t === `vercel` || t === `vercel-cli`) {
		t === `vercel-cli` && e$1 && await refreshVercelCliConnection();
		let n = t === `vercel` ? await resolveVercelSession(e$1).catch(rethrowMissingGatewayCredentials) : await readVercelCliConnection();
		if (!n) throw createGatewayMissingCredentialsError();
		return {
			kind: `oauth`,
			token: `accessToken` in n ? n.accessToken : n.token,
			teamId: process.env.EVE_MODEL_TEAM ?? n.teamId,
			teamName: process.env.EVE_MODEL_TEAM_NAME ?? (`teamName` in n ? n.teamName : n.teamId)
		};
	}
	return t === `ai-gateway-key` ? {
		kind: `api-key`,
		token: await resolveModelApiKey(`ai-gateway-key`).catch(rethrowMissingGatewayCredentials)
	} : t !== `ai-gateway-project` && process.env.AI_GATEWAY_API_KEY?.trim() ? {
		kind: `api-key`,
		token: process.env.AI_GATEWAY_API_KEY
	} : {
		kind: `oidc`,
		token: await e().catch((e) => {
			throw isErrnoCode(e, `ENOENT`) || e instanceof Error && MISSING_VERCEL_OIDC_ERROR.test(e.message) ? createGatewayMissingCredentialsError() : e;
		})
	};
}
function normalizeApproval(e, t) {
	if (typeof e == `function`) return e;
	let n = expectObjectRecord(e, t);
	return expectOnlyKnownKeys(n, [
		`request`,
		`prompt`,
		`response`
	], t), {
		request: expectFunction(n.request, t),
		prompt: n.prompt === void 0 ? void 0 : expectFunction(n.prompt, t),
		response: n.response === void 0 ? void 0 : expectFunction(n.response, t)
	};
}
function normalizeAgentApproval(e, t) {
	return expectFunction(e, t);
}
const PROTOCOL_KEY = Symbol.for(`eve.connection-protocol`);
function readStampedConnectionProtocol(e) {
	if (typeof e == `object` && e && PROTOCOL_KEY in e) return e[PROTOCOL_KEY];
}
function createConnectionInstanceId(e) {
	return `connection:${createHash(`sha256`).update(JSON.stringify([
		e.sourceId,
		e.connectionName,
		e.protocol,
		e.url,
		e.instanceKey ?? ``
	])).digest(`base64url`)}`;
}
const KNOWN_TOP_LEVEL_KEYS = [
	`approval`,
	`auth`,
	`description`,
	`forwardPrincipal`,
	`experimental`,
	`headers`,
	`instanceKey`,
	`listingTimeoutMs`,
	`skills`,
	`protocolVersionDiscovery`,
	`toolCall`,
	`tools`,
	`url`
];
const KNOWN_OPENAPI_TOP_LEVEL_KEYS = [
	`approval`,
	`auth`,
	`baseUrl`,
	`description`,
	`headers`,
	`instanceKey`,
	`operations`,
	`spec`,
	`toolCall`
];
const KNOWN_AUTHORIZATION_KEYS = [
	`completeAuthorization`,
	`credentialOwner`,
	`displayName`,
	`evict`,
	`getToken`,
	`principalType`,
	`startAuthorization`,
	`vercelConnect`
];
const KNOWN_TOOL_CALL_KEYS = [`providedArguments`, `toModelOutput`];
function normalizeMcpClientConnectionDefinition(e, t) {
	let n = expectObjectRecord(e, t);
	expectOnlyKnownKeys(n, KNOWN_TOP_LEVEL_KEYS, t), function(e, t) {
		if (typeof e.url != `string` || !URL.canParse(e.url)) throw Error(`${t} The "url" field must be a valid URL.`);
		let n = new URL(e.url);
		if (n.protocol !== `https:` && n.protocol !== `http:`) throw Error(`${t} The "url" field must use the http or https protocol, got "${n.protocol}".`);
		if (n.protocol === `http:` && !function(e) {
			if (isLoopbackHostname(e) || isReservedIpAddress(e)) return !0;
			let t = e.trim().toLowerCase().replace(/\.$/u, ``);
			return t.length === 0 ? !1 : !t.includes(`.`) && !t.includes(`:`) || t.endsWith(`.internal`) || t.endsWith(`.local`) || t.endsWith(`.svc`);
		}(n.hostname)) throw Error(`${t} The "url" field must use https for non-local hosts, got "${n.protocol}//${n.host}".`);
	}(n, t), validateDescription(n, t), validateInstanceKey(n, t);
	let r = normalizeAuthorization(n, t);
	let i = normalizeHeaders(n, t);
	let a = normalizeConnectionToolCall(n, t);
	let o = normalizeFilterField(n, `tools`, t);
	if (r !== void 0 && i !== void 0 && typeof i != `function` && Object.keys(i).some((e) => e.toLowerCase() === `authorization`)) throw Error(`${t} "headers" must not include an "Authorization" key when "auth" is also provided.`);
	let s = {
		description: n.description,
		url: n.url
	};
	let c = n.experimental === void 0 ? void 0 : expectObjectRecord(n.experimental, `${t} experimental must be an object.`);
	if (c !== void 0 && expectOnlyKnownKeys(c, [`events`], t), c?.events !== void 0) {
		let e = expectObjectRecord(c.events, `${t} experimental.events must be an object.`);
		if (expectOnlyKnownKeys(e, [
			`onEvent`,
			`onGap`,
			`onTerminated`
		], t), typeof e.onEvent != `function` || e.onGap !== void 0 && typeof e.onGap != `function` || e.onTerminated !== void 0 && typeof e.onTerminated != `function`) throw Error(`${t} experimental.events requires onEvent; onGap and onTerminated must be functions when provided.`);
		if (r === void 0 || typeof r == `function` || r.vercelConnect?.experimental_events === void 0) throw Error(`${t} experimental.events requires a static Connect auth provider with the events bridge.`);
		s.experimental = { events: {
			onEvent: e.onEvent,
			onGap: e.onGap,
			onTerminated: e.onTerminated
		} };
	}
	if (n.protocolVersionDiscovery !== void 0) {
		if (typeof n.protocolVersionDiscovery != `boolean`) throw Error(`${t} "protocolVersionDiscovery" must be a boolean.`);
		s.protocolVersionDiscovery = n.protocolVersionDiscovery;
	}
	if (n.forwardPrincipal !== void 0) {
		if (typeof n.forwardPrincipal != `boolean`) throw Error(`${t} "forwardPrincipal" must be a boolean.`);
		s.forwardPrincipal = n.forwardPrincipal;
	}
	if (n.skills !== void 0) {
		if (typeof n.skills != `boolean`) throw Error(`${t} "skills" must be a boolean.`);
		s.skills = n.skills;
	}
	return n.listingTimeoutMs !== void 0 && (s.listingTimeoutMs = function(e, t) {
		if (typeof e != `number` || !Number.isInteger(e) || e <= 0 || e > 12e4) throw Error(`${t} "listingTimeoutMs" must be a positive integer of at most 120000.`);
		return e;
	}(n.listingTimeoutMs, t)), n.instanceKey !== void 0 && (s.instanceKey = n.instanceKey), r !== void 0 && (s.auth = r), i !== void 0 && (s.headers = i), a !== void 0 && (s.toolCall = a), o !== void 0 && (s.tools = o), n.approval !== void 0 && (s.approval = normalizeApproval(n.approval, t)), s;
}
function normalizeConnectionToolCall(e, t) {
	if (e.toolCall === void 0) return;
	let n = expectObjectRecord(e.toolCall, `${t} The "toolCall" field must be a plain object.`);
	expectOnlyKnownKeys(n, KNOWN_TOOL_CALL_KEYS, `${t} The "toolCall" field`);
	let r = {};
	if (n.providedArguments !== void 0 && (r.providedArguments = function(e, t) {
		let n = expectObjectRecord(e, `${t} The "toolCall.providedArguments" field must be a plain object.`);
		for (let [e, r] of Object.entries(n)) if (typeof r != `function` && !(typeof r == `object` && r && typeof r.then == `function`)) try {
			parseJsonValue(r);
		} catch {
			throw Error(`${t} The "toolCall.providedArguments.${e}" value must be JSON-serializable, a Promise, or a function.`);
		}
		return n;
	}(n.providedArguments, t)), n.toModelOutput !== void 0) {
		if (typeof n.toModelOutput != `function`) throw Error(`${t} The "toolCall.toModelOutput" field must be a function.`);
		r.toModelOutput = n.toModelOutput;
	}
	return r;
}
function normalizeOpenApiConnectionDefinition(e, t) {
	let n = expectObjectRecord(e, t);
	expectOnlyKnownKeys(n, KNOWN_OPENAPI_TOP_LEVEL_KEYS, t), function(e, t) {
		let n = e.spec;
		if (typeof n == `string`) {
			if (!URL.canParse(n)) throw Error(`${t} The "spec" field must be a valid URL when provided as a string.`);
			let e = new URL(n);
			if (e.protocol !== `https:` && e.protocol !== `http:`) throw Error(`${t} The "spec" URL must use the http or https protocol, got "${e.protocol}".`);
		} else if (typeof n != `object` || !n || Array.isArray(n)) throw Error(`${t} The "spec" field must be a URL string or an inline OpenAPI document object.`);
	}(n, t), function(e, t) {
		if (e.baseUrl === void 0) return;
		if (typeof e.baseUrl != `string` || !URL.canParse(e.baseUrl)) throw Error(`${t} The "baseUrl" field must be a valid URL when provided.`);
		let n = new URL(e.baseUrl);
		if (n.protocol !== `https:` && n.protocol !== `http:`) throw Error(`${t} The "baseUrl" field must use the http or https protocol, got "${n.protocol}".`);
	}(n, t), validateDescription(n, t), validateInstanceKey(n, t);
	let r = normalizeAuthorization(n, t);
	let i = normalizeHeaders(n, t);
	let a = normalizeFilterField(n, `operations`, t);
	let o = normalizeConnectionToolCall(n, t);
	if (r !== void 0 && i !== void 0 && typeof i != `function` && Object.keys(i).some((e) => e.toLowerCase() === `authorization`)) throw Error(`${t} "headers" must not include an "Authorization" key when "auth" is also provided.`);
	let s = {
		description: n.description,
		spec: n.spec
	};
	return n.baseUrl !== void 0 && (s.baseUrl = n.baseUrl), n.instanceKey !== void 0 && (s.instanceKey = n.instanceKey), r !== void 0 && (s.auth = r), i !== void 0 && (s.headers = i), o !== void 0 && (s.toolCall = o), a !== void 0 && (s.operations = a), n.approval !== void 0 && (s.approval = normalizeApproval(n.approval, t)), s;
}
function validateDescription(e, t) {
	if (typeof e.description != `string` || e.description.length === 0) throw Error(`${t} The "description" field must be a non-empty string.`);
}
function validateInstanceKey(e, t) {
	if (e.instanceKey !== void 0 && (typeof e.instanceKey != `string` || e.instanceKey.length === 0)) throw Error(`${t} The "instanceKey" field must be a non-empty string.`);
}
function normalizeAuthorization(e, t) {
	if (e.auth === void 0) return;
	if (typeof e.auth == `function`) return e.auth;
	let n = expectObjectRecord(e.auth, `${t} The "auth" field must be an object with a "getToken" method or a function.`);
	return expectOnlyKnownKeys(n, KNOWN_AUTHORIZATION_KEYS, `${t} The "auth" field`), normalizeAuthorizationSpec(n, t);
}
function normalizeHeaders(e, t) {
	if (e.headers === void 0) return;
	if (typeof e.headers == `function`) return e.headers;
	if (typeof e.headers != `object` || e.headers === null || Array.isArray(e.headers)) throw Error(`${t} The "headers" field must be a plain object or a function.`);
	let n = e.headers;
	for (let [e, r] of Object.entries(n)) {
		let n = typeof r;
		if (n !== `string` && n !== `function` && n !== `object` || n === `object` && (r === null || typeof r.then != `function`)) throw Error(`${t} The "headers.${e}" value must be a string, Promise, or function.`);
	}
	return n;
}
function normalizeFilterField(e, t, n) {
	let r = e[t];
	if (r === void 0) return;
	if (typeof r != `object` || !r || Array.isArray(r)) throw Error(`${n} The "${t}" field must specify either "allow" or "block".`);
	let i = `allow` in r;
	let a = `block` in r;
	if (i && a) throw Error(`${n} The "${t}" field must specify either "allow" or "block", not both.`);
	if (!i && !a) throw Error(`${n} The "${t}" field must specify either "allow" or "block".`);
	return i ? (validateStringArray(r.allow, `${n} The "${t}.allow"`), { allow: r.allow }) : (validateStringArray(r.block, `${n} The "${t}.block"`), { block: r.block });
}
function validateStringArray(e, t) {
	if (!Array.isArray(e)) throw Error(`${t} field must be an array of strings.`);
	for (let n = 0; n < e.length; n++) if (typeof e[n] != `string`) throw Error(`${t}[${n}] must be a string.`);
}
function buildConnectionFromProtocol(e, t, n, r) {
	let { dynamic: i, message: a } = r;
	let o = i ? void 0 : expectObjectRecord(t, a);
	let s = o?.auth;
	let c = s === void 0 ? void 0 : typeof s == `function` ? s : normalizeAuthorizationSpec(s, `Connection "${n.connectionName}" at "${n.logicalPath}":`);
	let l = i ? void 0 : extractVercelConnectMetadata(typeof s == `object` && s ? s.vercelConnect : void 0);
	let u = e === `openapi`;
	let d = u ? normalizeOpenApiConnectionDefinition(t, a) : void 0;
	let f = u ? void 0 : normalizeMcpClientConnectionDefinition(t, a);
	let p = d ?? f;
	let m = d ? d.baseUrl ?? `` : f.url;
	if (registerDefinitionSource(t, {
		kind: `connection`,
		logicalPath: n.logicalPath,
		name: n.connectionName
	}, i ? void 0 : connectionDefinitionKey(m, p.description)), i && p.auth !== void 0 && p.instanceKey === void 0) throw Error(`${a} Authenticated dynamic connections must set "instanceKey" so eve can isolate their cached schemas and auth state across principals.`);
	if (i && f?.experimental?.events !== void 0) throw Error(`${a} experimental_events requires a statically authored connection so eve can mount its receiver at build time.`);
	let h = i ? p.auth : c;
	let g;
	if (!i && f?.experimental?.events !== void 0) {
		let e = typeof h == `object` ? h : void 0;
		if (e?.vercelConnect?.experimental_events === void 0) throw Error(`Connection "${n.connectionName}": experimental.events requires a static Connect auth provider with the events bridge.`);
		g = {
			authorization: e,
			backend: e.vercelConnect.experimental_events,
			callbacks: f.experimental.events,
			connector: e.vercelConnect.connector
		};
	}
	return definedFields({
		approval: p.approval,
		authorization: h,
		connectionName: n.connectionName,
		description: p.description,
		experimental_events: g,
		exportName: n.exportName,
		forwardPrincipal: f?.forwardPrincipal,
		headers: i ? p.headers : o.headers,
		instanceId: createConnectionInstanceId({
			connectionName: n.connectionName,
			instanceKey: p.instanceKey,
			protocol: e,
			sourceId: n.sourceId,
			url: m
		}),
		listingTimeoutMs: f?.listingTimeoutMs,
		skills: f?.skills,
		credentialBoundSessions: f?.skills,
		logicalPath: n.logicalPath,
		protocol: e,
		protocolVersionDiscovery: f?.protocolVersionDiscovery,
		sourceId: n.sourceId,
		sourceKind: `module`,
		spec: u ? i ? d.spec : o.spec : void 0,
		toolCall: i ? p.toolCall : o.toolCall,
		tools: i ? u ? d.operations : f.tools : u ? o.operations : o.tools,
		url: m,
		vercelConnect: l
	});
}
function resolveConnectionValue(e, t, n) {
	let r = `Expected the connection export "${e.exportName ?? `default`}" from "${e.logicalPath}" to match the public eve shape.`;
	if (isDynamicSentinel(t)) return assertDynamicSentinelKeys(t, e.logicalPath), {
		definition: {
			evaluate: dynamicEvaluate(t),
			...n.kind === `extension` && { extensionNamespace: n.namespace },
			kind: `connection`,
			logicalPath: e.logicalPath,
			slug: e.connectionName,
			sourceId: e.sourceId,
			sourceKind: `module`
		},
		kind: `dynamic`
	};
	let i = eveNamespaceReservation(e.connectionName);
	if (i !== void 0) throw Error(`Connection "${e.logicalPath}" uses the reserved name "${e.connectionName}". Rename its path; ${i}.`);
	let a = readStampedConnectionProtocol(t);
	if (a === void 0) throw Error(`Connection "${e.logicalPath}" exports a plain object. Wrap it in defineMcpClientConnection({...}) or defineOpenAPIConnection({...}) from "eve/connections"; plain objects no longer default to MCP.`);
	return {
		definition: buildConnectionFromProtocol(a, t, e, {
			dynamic: !1,
			message: r
		}),
		kind: `connection`
	};
}
function resolveDynamicConnectionValue(e, t) {
	let n = readStampedConnectionProtocol(e);
	let r = `Dynamic connection "${t.connectionName}" from "${t.logicalPath}" must be created by defineMcpClientConnection() or defineOpenAPIConnection().`;
	if (n === void 0) throw Error(r);
	return buildConnectionFromProtocol(n, e, t, {
		dynamic: !0,
		message: r
	});
}
export { MODEL_HELPERS, developmentModelBrokerAvailable, normalizeAgentApproval, readDevelopmentModelCredential, readStampedConnectionProtocol, resolveConnectionValue, resolveDynamicConnectionValue, resolveGatewayModelCredential, w };
