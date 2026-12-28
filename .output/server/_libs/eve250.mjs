function e(e, n) {
	let r = async (t, r) => {
		let i = new Headers(r?.headers), a = await n(r?.method ?? `GET`, t);
		for (let [e, t] of Object.entries(a)) i.set(e, t);
		let o = await e(t, {
			...r,
			headers: i
		});
		return n.onResponse?.(t, o.headers), o;
	};
	return async (e, n) => {
		var i;
		let a = typeof e == `object` && e && `url` in e && `method` in e && `headers` in e ? {
			url: e.url,
			init: {
				method: e.method,
				headers: e.headers,
				body: e.body,
				signal: e.signal,
				redirect: e.redirect,
				...e.body ? { duplex: `half` } : {},
				...n
			}
		} : {
			url: String(e),
			init: n
		}, o = await r(a.url, a.init);
		return !t(o) || (i = a.init?.body) instanceof ReadableStream || typeof i == `object` && i && Symbol.asyncIterator in i && !(i instanceof Uint8Array) ? o : (await o.body?.cancel(), r(a.url, a.init));
	};
}
function t(e) {
	return e.status === 401 && !!e.headers.get(`dpop-nonce`) && /use_dpop_nonce/i.test(e.headers.get(`www-authenticate`) ?? ``);
}
function r() {
	return {
		token: process.env.VERCEL_TOKEN || void 0,
		teamId: process.env.VERCEL_ORG_ID || process.env.VERCEL_TEAM_ID || void 0,
		projectId: process.env.VERCEL_PROJECT_ID || void 0
	};
}
export { e, r, t };
