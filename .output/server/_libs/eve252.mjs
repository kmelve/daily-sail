import { NEVER, ZodError } from "./zod.mjs";
import { _enum, array, literal, number, object, string, unknown } from "./zod4.mjs";
import { ZodIssueCode } from "./zod5.mjs";
import { f } from "./eve147.mjs";
import { e } from "./eve250.mjs";
import a from "node:fs";
import n, * as c from "node:path";
import * as o from "node:fs/promises";
import { homedir } from "node:os";
import { g as g$1 } from "./eve251.mjs";
import d from "os";
import { setTimeout } from "node:timers/promises";
const p = string().transform((e, t) => {
	try {
		return JSON.parse(e);
	} catch (e) {
		return t.addIssue({
			code: ZodIssueCode.custom,
			message: `Invalid JSON: ${e.message}`
		}), NEVER;
	}
});
var m = /* @__PURE__ */ f(g$1(), 1);
const h = number().transform((e) => /* @__PURE__ */ new Date(e * 1e3)), g = object({
	token: string().min(1).optional(),
	refreshToken: string().min(1).optional(),
	expiresAt: h.optional()
}), _ = p.pipe(g), v = (e) => {
	try {
		return a.lstatSync(e).isDirectory();
	} catch {
		return !1;
	}
}, y = () => {
	if (process.env.VERCEL_AUTH_CONFIG_DIR) return process.env.VERCEL_AUTH_CONFIG_DIR;
	let e = (0, m.default)(`com.vercel.cli`).dataDirs();
	return [
		...e,
		n.join(homedir(), `.now`),
		...(0, m.default)(`now`).dataDirs()
	].find((e) => v(e)) || e[0];
}, b = () => {
	try {
		let e = n.join(y(), `auth.json`);
		return _.parse(a.readFileSync(e, `utf8`));
	} catch {
		return null;
	}
};
function x(e) {
	let t = n.join(y(), `auth.json`);
	a.mkdirSync(n.dirname(t), { recursive: !0 });
	let n$1 = {
		token: e.token,
		expiresAt: e.expiresAt && Math.round(e.expiresAt.getTime() / 1e3),
		refreshToken: e.refreshToken
	};
	a.writeFileSync(t, JSON.stringify(n$1) + `
`);
}
const S = `${d.hostname()} @ vercel/sandbox/5.4.1 node-${process.version} ${d.platform()} (${d.arch()})`, C = new URL(`https://vercel.com`), w = `cl_HYyOPBNtFMfHhaUn9L4QPfTZz6TP47bp`, T = object({
	issuer: string().url(),
	device_authorization_endpoint: string().url(),
	token_endpoint: string().url(),
	revocation_endpoint: string().url(),
	jwks_uri: string().url(),
	introspection_endpoint: string().url()
});
let E;
const D = object({
	device_code: string(),
	user_code: string(),
	verification_uri: string().url(),
	verification_uri_complete: string().url(),
	expires_in: number(),
	interval: number()
}), O = object({
	active: literal(!0),
	client_id: string(),
	session_id: string()
}).or(object({ active: literal(!1) }));
async function k() {
	if (E) return E;
	let e = await fetch(new URL(`.well-known/openid-configuration`, C), { headers: {
		"Content-Type": `application/json`,
		"user-agent": S
	} });
	return E = T.parse(await e.json());
}
async function A() {
	let e = await k();
	return {
		async deviceAuthorizationRequest() {
			let t = await (await fetch(e.device_authorization_endpoint, {
				method: `POST`,
				headers: {
					"Content-Type": `application/x-www-form-urlencoded`,
					"user-agent": S
				},
				body: new URLSearchParams({
					client_id: w,
					scope: `openid offline_access`
				})
			})).json(), n = D.safeParse(t);
			if (!n.success) throw new N(`Failed to parse device authorization response from the Vercel authorization server.`, t);
			return {
				device_code: n.data.device_code,
				user_code: n.data.user_code,
				verification_uri: n.data.verification_uri,
				verification_uri_complete: n.data.verification_uri_complete,
				expiresAt: Date.now() + n.data.expires_in * 1e3,
				interval: n.data.interval
			};
		},
		async deviceAccessTokenRequest(t) {
			try {
				return [null, await fetch(e.token_endpoint, {
					method: `POST`,
					headers: {
						"Content-Type": `application/x-www-form-urlencoded`,
						"user-agent": S
					},
					body: new URLSearchParams({
						client_id: w,
						grant_type: `urn:ietf:params:oauth:grant-type:device_code`,
						device_code: t
					}),
					signal: AbortSignal.timeout(1e4)
				})];
			} catch (e) {
				return e instanceof Error ? [e] : [Error(`An unknown error occurred. See the logs for details.`, { cause: e })];
			}
		},
		async processTokenResponse(e) {
			let t = await e.json(), n = j.safeParse(t);
			return n.success ? [null, n.data] : [new N(`Failed to parse token response from the Vercel authorization server.`, t)];
		},
		async revokeToken(t) {
			let n = await fetch(e.revocation_endpoint, {
				method: `POST`,
				headers: {
					"Content-Type": `application/x-www-form-urlencoded`,
					"user-agent": S
				},
				body: new URLSearchParams({
					token: t,
					client_id: w
				})
			});
			if (!n.ok) return new N(`Revocation request failed`, await n.json());
		},
		async refreshToken(t) {
			let n = await fetch(e.token_endpoint, {
				method: `POST`,
				headers: {
					"Content-Type": `application/x-www-form-urlencoded`,
					"user-agent": S
				},
				body: new URLSearchParams({
					client_id: w,
					grant_type: `refresh_token`,
					refresh_token: t
				})
			}), [r, i] = await this.processTokenResponse(n);
			if (r) throw r;
			return i;
		},
		async introspectToken(t) {
			let n = await (await fetch(e.introspection_endpoint, {
				method: `POST`,
				headers: {
					"Content-Type": `application/x-www-form-urlencoded`,
					"user-agent": S
				},
				body: new URLSearchParams({ token: t })
			})).json(), r = O.safeParse(n);
			if (!r.success) throw new N(`Failed to parse introspection response from the Vercel authorization server.`, n);
			return r.data;
		}
	};
}
const j = object({
	access_token: string(),
	token_type: literal(`Bearer`),
	expires_in: number(),
	refresh_token: string().optional(),
	scope: string().optional()
}), M = object({
	error: _enum([
		`invalid_request`,
		`invalid_client`,
		`invalid_grant`,
		`unauthorized_client`,
		`unsupported_grant_type`,
		`invalid_scope`,
		`server_error`,
		`authorization_pending`,
		`slow_down`,
		`access_denied`,
		`expired_token`,
		`unsupported_token_type`
	]),
	error_description: string().optional(),
	error_uri: string().optional()
});
var N = class extends Error {
	constructor(e, t) {
		super(e), this.name = `OAuthError`;
		let n = function(e) {
			try {
				return M.parse(e);
			} catch (e) {
				return e instanceof ZodError ? /* @__PURE__ */ TypeError(`Invalid OAuth error response: ${e.message}`) : /* @__PURE__ */ TypeError(`Failed to parse OAuth error response`);
			}
		}(t);
		if (n instanceof TypeError) {
			this.cause = /* @__PURE__ */ Error(`Unexpected response from the Vercel authorization server.`), this.code = `server_error`;
			return;
		}
		let r = n.error;
		n.error_description && (r += `: ${n.error_description}`), n.error_uri && (r += ` (${n.error_uri})`), this.cause = Error(r), this.code = n.error;
	}
};
function P(e) {
	return e instanceof N;
}
async function* F({ request: e, oauth: t }) {
	let n = new AbortController();
	try {
		let r = e.interval * 1e3;
		for (; Date.now() < e.expiresAt;) {
			let [i, a] = await t.deviceAccessTokenRequest(e.device_code);
			if (i) {
				if (i.message.includes(`timeout`)) {
					r *= 2, yield {
						_tag: `Timeout`,
						newInterval: r
					}, await setTimeout(r, { signal: n.signal });
					continue;
				}
				yield {
					_tag: `Error`,
					error: i
				};
				return;
			}
			yield {
				_tag: `Response`,
				response: a.clone()
			};
			let [o, s] = await t.processTokenResponse(a);
			if (P(o)) {
				let { code: e } = o;
				switch (e) {
					case `authorization_pending`:
						await setTimeout(r, { signal: n.signal });
						continue;
					case `slow_down`:
						r += 5e3, yield {
							_tag: `SlowDown`,
							newInterval: r
						}, await setTimeout(r, { signal: n.signal });
						continue;
					default:
						yield {
							_tag: `Error`,
							error: o.cause
						};
						return;
				}
			}
			if (o) {
				yield {
					_tag: `Error`,
					error: o
				};
				return;
			}
			x({
				token: s.access_token,
				expiresAt: new Date(Date.now() + s.expires_in * 1e3),
				refreshToken: s.refresh_token
			});
			return;
		}
		yield {
			_tag: `Error`,
			error: /* @__PURE__ */ Error(`Timed out waiting for authentication. Please try again.`)
		};
		return;
	} finally {
		n.abort();
	}
}
var I = class extends Error {
	constructor(e) {
		super(`HTTP ${e.statusCode}: ${e.responseText}`), this.name = `NotOk`, this.response = e;
	}
};
async function L(e$1) {
	let n = await (e$1.getAuthHeaders ? e(fetch, e$1.getAuthHeaders) : fetch)(`https://vercel.com/api${e$1.endpoint}`, {
		method: e$1.method,
		body: e$1.body,
		headers: {
			...!e$1.getAuthHeaders && { Authorization: `Bearer ${e$1.token}` },
			"Content-Type": `application/json`
		}
	});
	if (!n.ok) {
		let e = await n.text();
		try {
			let { error: t } = JSON.parse(e);
			e = `${t.code.toUpperCase()}: ${t.message}`;
		} catch {}
		throw new I({
			responseText: e,
			statusCode: n.status
		});
	}
	return await n.json();
}
const R = p.pipe(object({
	projectId: string(),
	orgId: string()
}));
async function z(e) {
	let t = c.join(e, `.vercel`, `project.json`), n;
	try {
		n = await o.readFile(t, `utf-8`);
	} catch {
		return null;
	}
	let r = R.safeParse(n);
	return r.success ? {
		projectId: r.data.projectId,
		teamId: r.data.orgId
	} : null;
}
const B = object({ user: object({
	defaultTeamId: string().nullable(),
	username: string()
}) }), V = object({
	id: string(),
	slug: string(),
	updatedAt: number().optional(),
	membership: object({ role: string() }),
	billing: object({ plan: string() })
}), H = object({
	teams: array(unknown()).transform((e) => e.flatMap((e) => {
		let t = V.safeParse(e);
		return t.success ? [t.data] : [];
	})),
	pagination: object({
		count: number(),
		next: number().nullable()
	})
}), U = `vercel-sandbox-default-project`;
function W(e) {
	return e instanceof I && (e.response.statusCode === 402 || e.response.statusCode === 403);
}
async function G(e) {
	let t = {
		token: e.token,
		getAuthHeaders: e.getAuthHeaders
	}, n = await z(e.cwd ?? process.cwd());
	if (n) {
		let e = await q(t, n.teamId, n.projectId);
		return {
			...n,
			created: !1,
			...e
		};
	}
	if (e.teamId) return K(t, e.teamId);
	let { defaultTeamId: r, username: a } = (await L({
		...t,
		endpoint: `/v2/user`
	}).then(B.parse)).user;
	if (r) try {
		let e = await K(t, r);
		try {
			let n = await L({
				...t,
				endpoint: `/v2/teams/${encodeURIComponent(r)}`
			}).then(object({ slug: string() }).parse);
			return {
				...e,
				teamSlug: n.slug
			};
		} catch {
			return e;
		}
	} catch (e) {
		if (!W(e)) throw e;
	}
	let o = null;
	do {
		let e = o === null ? `/v2/teams?limit=20` : `/v2/teams?limit=20&until=${o}`, n = await L({
			...t,
			endpoint: e
		}).then(H.parse);
		o = n.pagination.next;
		let i = n.teams.filter((e) => e.membership.role === `OWNER` && e.billing.plan === `hobby`);
		if (i.length === 0) continue;
		let s = i.find((e) => e.slug === a) ?? i.sort((e, t) => (t.updatedAt ?? 0) - (e.updatedAt ?? 0))[0];
		if (s && s.id !== r) try {
			return {
				...await K(t, s.id),
				teamSlug: s.slug
			};
		} catch (e) {
			if (!W(e)) throw e;
		}
	} while (o !== null);
	try {
		return {
			...await K(t, a),
			teamSlug: a
		};
	} catch (e) {
		if (!W(e)) throw e;
	}
	throw new I({
		statusCode: 403,
		responseText: `Authenticated as "${a}" but none of the available teams allow sandbox creation.`
	});
}
async function K(e, t) {
	let n = t.startsWith(`team_`) ? `teamId=${encodeURIComponent(t)}` : `slug=${encodeURIComponent(t)}`, r = !1;
	try {
		await L({
			...e,
			endpoint: `/v2/projects/vercel-sandbox-default-project?${n}`
		});
	} catch (t) {
		if (!(t instanceof I) || t.response.statusCode !== 404) throw t;
		await L({
			...e,
			endpoint: `/v11/projects?${n}`,
			method: `POST`,
			body: JSON.stringify({ name: U })
		}), r = !0;
	}
	return {
		projectId: U,
		teamId: t,
		created: r
	};
}
async function q(e, t, n) {
	try {
		let r = t.startsWith(`team_`) ? `teamId=${encodeURIComponent(t)}` : `slug=${encodeURIComponent(t)}`, [a, o] = await Promise.all([L({
			...e,
			endpoint: `/v2/teams/${encodeURIComponent(t)}`
		}).then(object({ slug: string() }).parse), L({
			...e,
			endpoint: `/v2/projects/${encodeURIComponent(n)}?${r}`
		}).then(object({ name: string() }).parse)]);
		return {
			teamSlug: a.slug,
			projectSlug: o.name
		};
	} catch {
		return {};
	}
}
export { A, F, G, I, P, b, x };
