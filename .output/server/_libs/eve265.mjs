import { c } from "./eve147.mjs";
import { p, v, x } from "./eve251.mjs";
import { l } from "./eve148.mjs";
var token_D_YobFSf_default = (/* @__PURE__ */ c(((e, a) => {
	var o = Object.defineProperty, s = Object.getOwnPropertyDescriptor, c = Object.getOwnPropertyNames, l$1 = Object.prototype.hasOwnProperty, u = (e, i) => {
		for (var n in i) o(e, n, {
			get: i[n],
			enumerable: !0
		});
	}, d = (e, i, n, t) => {
		if (i && typeof i == `object` || typeof i == `function`) for (let r of c(i)) !l$1.call(e, r) && r !== n && o(e, r, {
			get: () => i[r],
			enumerable: !(t = s(i, r)) || t.enumerable
		});
		return e;
	}, f = {};
	u(f, { refreshToken: () => _ }), a.exports = ((e) => d(o({}, `__esModule`, { value: !0 }), e))(f);
	var p$1 = v(), m = p(), h = l(), g = x();
	async function _(e) {
		let i = e?.project, n = e?.team;
		if (!i && !n) {
			let e = (0, g.findProjectInfo)();
			i = e.projectId, n = e.teamId;
		} else if (!i || !n) {
			let e = (0, g.findProjectInfo)();
			i ??= e.projectId, n ??= e.teamId;
		}
		if (!i) throw new h.VercelOidcTokenError("Failed to refresh OIDC token: No project specified. Try re-linking your project with `vc link`");
		let t = (0, g.loadToken)(i);
		if (!t || (0, g.isExpired)((0, g.getTokenPayload)(t.token), e?.expirationBufferMs)) {
			try {
				t = await (0, g.getVercelOidcTokenFromCli)(i, n);
			} catch (r) {
				if (!v$1(r) || y()) throw r;
				let a = await (0, g.getVercelToken)({ expirationBufferMs: e?.expirationBufferMs });
				t = await (0, g.getVercelOidcToken)(a, i, n);
			}
			if (!t) throw new h.VercelOidcTokenError(`Failed to refresh OIDC token`);
			(0, g.saveToken)(t, i);
		}
		process.env.VERCEL_OIDC_TOKEN = t.token;
	}
	function v$1(e) {
		return e instanceof h.VercelOidcTokenError && e.cause instanceof m.VercelCliError && (e.cause.code === `VERCEL_CLI_NOT_FOUND` || e.cause.code === `VERCEL_CLI_ERRORED`);
	}
	function y() {
		let e = (0, p$1.getGlobalPathConfig)();
		if (process.env.__VERCEL_FF_DPOP === `1` || (0, p$1.getLikelyEffectiveCredStorage)(e) === `keyring`) return !0;
		if (process.env.__VERCEL_FF_DPOP === `0`) return !1;
		try {
			return (0, p$1.readGlobalConfigFile)((0, p$1.getConfigFilePath)(e)).dpopLogin === !0;
		} catch (e) {
			if (e.code === `ENOENT`) return !1;
			throw e;
		}
	}
})))();
export { token_D_YobFSf_default };
