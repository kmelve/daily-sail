import { isSignInCallbackToken } from "./eve223.mjs";
import { deliverToHostedHook } from "./eve140.mjs";
import { workflowCallbacks } from "./eve129.mjs";
new TextEncoder();
const utf8Decoder = new TextDecoder();
var PayloadTooLargeError = class extends Error {
	maxBytes;
	constructor(e, t = `Request body exceeds size limit.`) {
		super(t), this.name = `PayloadTooLargeError`, this.maxBytes = e;
	}
};
async function readLimitedBytes(e, t) {
	let n = e.headers.get(`content-length`);
	if (n !== null) {
		let e = Number(n);
		if (Number.isFinite(e) && e > t) throw new PayloadTooLargeError(t);
	}
	if (e.body === null) {
		let n = new Uint8Array(await e.arrayBuffer());
		if (n.byteLength > t) throw new PayloadTooLargeError(t);
		return n;
	}
	let r = e.body.getReader();
	let i = [];
	let a = 0;
	try {
		for (;;) {
			let { done: e, value: n } = await r.read();
			if (e) break;
			if (n !== void 0 && n.byteLength !== 0) {
				if ((a += n.byteLength) > t) throw await r.cancel().catch(() => void 0), new PayloadTooLargeError(t);
				i.push(n);
			}
		}
	} finally {
		r.releaseLock();
	}
	if (i.length === 0) return /* @__PURE__ */ new Uint8Array();
	if (i.length === 1) return i[0];
	let o = new Uint8Array(a);
	let s = 0;
	for (let e of i) o.set(e, s), s += e.byteLength;
	return o;
}
async function readLimitedText(e, t) {
	let n = await readLimitedBytes(e, t);
	return utf8Decoder.decode(n);
}
const PAGES = {
	received: {
		title: `Sign-in response received`,
		message: `Return to your app to check whether sign-in succeeded. You can close this tab.`,
		svg: `<circle cx="8" cy="8" r="7.25" stroke="currentColor" stroke-width="1.5" /><path d="M8 7v4" stroke="currentColor" stroke-width="1.5" /><circle cx="8" cy="4.5" r="0.75" fill="currentColor" />`
	},
	failed: {
		title: `Authorization not completed`,
		message: `You can close this tab and return to your app.`,
		svg: `<path fill="currentColor" fill-rule="evenodd" d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M8 6.94l2.47-2.47 1.06 1.06L9.06 8l2.47 2.47-1.06 1.06L8 9.06l-2.47 2.47-1.06-1.06L6.94 8 4.47 5.53l1.06-1.06z" clip-rule="evenodd" />`
	}
};
function buildAuthorizationCallbackPage(e) {
	let t = PAGES[e];
	let n = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t.title}</title>
    <style>
      :root {
        color-scheme: light dark;
        --background: oklch(0.984 0 0);
        --foreground: oklch(0.205 0 0);
        --secondary: oklch(0.42 0 0);
      }
      @media (prefers-color-scheme: dark) {
        :root {
          --background: oklch(0.027 0 0);
          --foreground: oklch(0.946 0 0);
          --secondary: oklch(0.706 0 0);
        }
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "Geist Sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
        -webkit-font-smoothing: antialiased;
        background: var(--background);
        color: var(--foreground);
      }
      .screen {
        min-height: 100vh;
        min-height: 100dvh;
        padding: 2rem 1rem;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--background);
        color: var(--foreground);
      }
      .content {
        width: 100%;
        max-width: 27.5rem;
      }
      .header {
        padding: 1.5rem 1.5rem 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .icon {
        width: 2rem;
        height: 2rem;
        margin-top: 1.5rem;
        color: var(--foreground);
      }
      .icon svg {
        display: block;
        width: 100%;
        height: 100%;
      }
      h1 {
        margin: 1.5rem 0 0;
        color: var(--foreground);
        font-size: 1.5rem;
        font-weight: 600;
        line-height: 2rem;
        letter-spacing: -0.06rem;
      }
      p {
        margin: 0;
        padding: 1rem 1.5rem;
        color: var(--secondary);
        font-size: 0.8125rem;
        line-height: 1.125rem;
        text-align: center;
      }
    </style>
  </head>
  <body>
    <main class="screen" aria-labelledby="authorization-title">
      <div class="content">
        <div class="header">
          <h1 id="authorization-title">${t.title}</h1>
          <div class="icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              ${t.svg}
            </svg>
          </div>
        </div>
        <div style="height: 0.5rem" aria-hidden="true"></div>
        <p>${t.message}</p>
      </div>
    </main>
  </body>
</html>`;
	return new Response(n, {
		headers: {
			"cache-control": `no-store`,
			"content-type": `text/html; charset=utf-8`
		},
		status: 200
	});
}
async function handleConnectionCallbackRequest(e, t) {
	let n = t.params.name;
	let r = t.params.attemptId;
	let i = t.params.token;
	if (typeof n != `string` || n.length === 0) return Response.json({
		error: `Missing connection name.`,
		ok: !1
	}, { status: 400 });
	if (typeof i != `string` || i.length === 0) return Response.json({
		error: `Missing callback token.`,
		ok: !1
	}, { status: 400 });
	if (typeof r != `string` || r.length === 0) return Response.json({
		error: `Missing authorization attempt ID.`,
		ok: !1
	}, { status: 400 });
	if (!isSignInCallbackToken(i)) return callbackNotPending();
	let a = await projectAuthorizationCallback(e);
	if (!a.ok) return a.response;
	let { callback: o } = a;
	let s = {
		kind: `authorization-callback`,
		payloads: [{ authorizationCallback: {
			attemptId: r,
			callback: o,
			connectionName: n
		} }]
	};
	try {
		await deliverToHostedHook(i, s) || await workflowCallbacks.resumeRunnableHook(i, s);
	} catch {
		return callbackNotPending();
	}
	return buildAuthorizationCallbackPage(o.params.error === void 0 ? `received` : `failed`);
}
function callbackNotPending() {
	return Response.json({
		error: `Connection callback not pending.`,
		ok: !1
	}, { status: 404 });
}
async function projectAuthorizationCallback(e) {
	let t = {};
	for (let [n, r] of new URL(e.url).searchParams) t[n] = r;
	let n;
	let r = e.method.toUpperCase();
	if (r !== `GET` && r !== `HEAD`) {
		try {
			n = await readLimitedText(e, 65536);
		} catch (e) {
			if (e instanceof PayloadTooLargeError) return {
				ok: !1,
				response: Response.json({
					error: `Callback request body exceeds size limit.`,
					ok: !1
				}, {
					headers: { "cache-control": `no-store` },
					status: 413
				})
			};
			n = void 0;
		}
		let r = e.headers.get(`content-type`) ?? ``;
		if (n && r.includes(`application/x-www-form-urlencoded`)) for (let [e, r] of new URLSearchParams(n)) t[e] = r;
	}
	return {
		callback: n === void 0 ? {
			params: t,
			method: r
		} : {
			params: t,
			method: r,
			body: n
		},
		ok: !0
	};
}
export { handleConnectionCallbackRequest };
