import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
const __filename = fileURLToPath(import.meta.url);
dirname(__filename);
createRequire(import.meta.url);
const PEOPLE = ["knut", "olga"];
const plain = (code) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
const hashCode = (code) => createHash("sha256").update(plain(code)).digest("hex");
let made = "";
const useSecret = (s) => {
	made = s;
};
const isPreview = (env = process.env) => env.VERCEL_ENV === "preview";
const TRIAL = {
	knut: "PREVIEW-KNUT",
	olga: "PREVIEW-OLGA"
};
function settings(env = process.env) {
	const secret = env.APP_SECRET ?? made;
	if (secret.length < 32) throw new Error("No signing secret yet.");
	const codes = Object.fromEntries(PEOPLE.map((p) => [p, isPreview(env) ? hashCode(TRIAL[p]) : (env[`CREW_CODE_${p.toUpperCase()}`] ?? "").toLowerCase()]));
	for (const p of PEOPLE) if (!/^[0-9a-f]{64}$/.test(codes[p])) throw new Error(`CREW_CODE_${p.toUpperCase()} must be the SHA-256 of that person's code.`);
	return {
		secret,
		codes
	};
}
function originOf(request, env = process.env) {
	if (env.APP_ORIGIN) return env.APP_ORIGIN.replace(/\/$/, "");
	if (env.VERCEL_PROJECT_PRODUCTION_URL && env.VERCEL_ENV === "production") return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
	return new URL(request.url).origin;
}
export { PEOPLE, hashCode, isPreview, originOf, plain, settings, useSecret };
