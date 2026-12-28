import { join, resolve } from "node:path";
import { isVercelEnvironment } from "./eve79.mjs";
function resolveDevelopmentStateDirectory(e) {
	let t = process.env["EVE_DEV_STATE_DIR"];
	return !isEveDevEnvironment() || t === void 0 || t.length === 0 ? join(e, `.eve`) : resolve(e, t);
}
function isEveDevEnvironment() {
	return process.env["EVE_DEV"] === `1`;
}
function isLocalDevelopmentServer() {
	return isVercelEnvironment() && process.env.VERCEL_ENV === `development` ? !0 : isEveDevEnvironment();
}
function resolveInstrumentationEnvironment() {
	return isEveDevEnvironment() || process.env.VERCEL_ENV === `development` ? `development` : process.env.VERCEL_ENV === `preview` ? `preview` : `production`;
}
export { isEveDevEnvironment, isLocalDevelopmentServer, resolveDevelopmentStateDirectory, resolveInstrumentationEnvironment };
