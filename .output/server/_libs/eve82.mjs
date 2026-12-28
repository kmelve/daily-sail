import { isLoopbackHostname } from "./eve81.mjs";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { networkInterfaces } from "node:os";
function readTrustedDevelopmentClientAddress(e, t) {
	let n = e.get("x-eve-dev-client-address");
	let r = e.get("x-eve-dev-client-address-signature");
	return n !== null && r !== null && isTrustedDevelopmentClientAddress(n, r, t) ? n : void 0;
}
function readTrustedDevelopmentPeer(e) {
	let t = readTrustedDevelopmentClientAddress(e, process.env["EVE_DEV_WORKFLOW_TRANSPORT_SECRET"]);
	if (t !== void 0) return isLocalMachineAddress(t) ? `local` : `remote`;
}
function isLocalMachineAddress(e) {
	if (isLoopbackHostname(e)) return !0;
	let t = e.toLowerCase().replace(/^\[(.*)\]$/u, `$1`).replace(/^::ffff:/u, ``);
	return Object.values(networkInterfaces()).some((e) => e?.some((e) => e.address.toLowerCase() === t));
}
function isTrustedDevelopmentClientAddress(e, t, n) {
	return e.length > 0 && t.length > 0 && n !== void 0 && n.length > 0 && timingSafeEqualStrings(t, signClientAddress(e, n));
}
function timingSafeEqualStrings(e, t) {
	let n = createHash(`sha256`).update(e).digest();
	let r = createHash(`sha256`).update(t).digest();
	return timingSafeEqual(n, r);
}
function signClientAddress(e, t) {
	return createHmac(`sha256`, t).update(e).digest(`base64url`);
}
const projectResolvers = /* @__PURE__ */ new WeakMap();
async function withVercelOidcProjectResolver(e, t) {
	let n = projectResolvers.get(e.request);
	projectResolvers.set(e.request, e.resolveCurrentProject);
	try {
		return await t();
	} finally {
		n === void 0 ? projectResolvers.delete(e.request) : projectResolvers.set(e.request, n);
	}
}
async function resolveVercelOidcCurrentProject(e) {
	let t = projectResolvers.get(e);
	return t === void 0 ? void 0 : await t();
}
export { isLocalMachineAddress, readTrustedDevelopmentClientAddress, readTrustedDevelopmentPeer, resolveVercelOidcCurrentProject, withVercelOidcProjectResolver };
