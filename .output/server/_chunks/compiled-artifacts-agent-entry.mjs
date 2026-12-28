import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { createRequire } from "node:module";
import { __exportAll, rootChannelModules } from "./compiled-artifacts-shared-Djb2Nrm_.mjs";
import { assembleStaticAgentEntry, resolveEntryChannelModules } from "../_libs/eve9.mjs";
import { interopAuthoredModuleNamespace } from "../_libs/eve11.mjs";
import { loadFrameworkProgrammaticModule, memoizeModuleNamespaceFactories } from "../_libs/eve10.mjs";
import { _enum, object, string } from "../_libs/zod4.mjs";
import { defineTool } from "../_libs/eve86.mjs";
const __filename = fileURLToPath(import.meta.url);
dirname(__filename);
createRequire(import.meta.url);
var sailing_log_exports = __exportAll({ default: () => sailing_log_default });
const day = string().regex(/^\d{4}-\d{2}-\d{2}$/);
var sailing_log_default = defineTool({
	title: "Sailing log",
	description: "The entries in Knut and Olga's sailing log for a range of days: lessons, daily laps with times, realistic laps with the wind, small games and exercises off the screen. At most 300 entries, the newest first.",
	annotations: {
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: false
	},
	inputSchema: object({
		from: day.optional().describe("First day, YYYY-MM-DD"),
		to: day.optional().describe("Last day, YYYY-MM-DD"),
		who: _enum(["knut", "olga"]).optional()
	}),
	async execute({ from, to, who }) {
		const [{ store }, { entries }, { brief }] = await Promise.all([
			import("./compiled-artifacts-shared-B9xct_ev.mjs"),
			import("./compiled-artifacts-shared-BUqmT3kM.mjs"),
			import("./compiled-artifacts-shared-BPxUvMqf.mjs")
		]);
		const list = (await entries(store(), from, to)).filter((e) => !who || e.who === who || e.who === "both").reverse();
		return {
			found: list.length,
			entries: list.slice(0, 300).map(brief)
		};
	}
});
var sailing_stats_exports = __exportAll({ default: () => sailing_stats_default });
var sailing_stats_default = defineTool({
	title: "Sailing stats",
	description: "Knut and Olga's sailing practice so far: the shared streak, days logged, races won on the same daily course, lessons finished, laps and best small-game scores for each of them.",
	annotations: {
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: false
	},
	inputSchema: object({ timeZone: string().max(60).optional().describe("IANA time zone for what counts as today, such as Europe/Madrid. Pacific time when left out.") }),
	async execute({ timeZone }) {
		const [{ store }, { entries }, { stats, dayIn }] = await Promise.all([
			import("./compiled-artifacts-shared-B9xct_ev.mjs"),
			import("./compiled-artifacts-shared-BUqmT3kM.mjs"),
			import("./compiled-artifacts-shared-BPxUvMqf.mjs")
		]);
		let today;
		try {
			today = dayIn(timeZone ?? "America/Los_Angeles");
		} catch {
			throw new Error(`Unknown time zone: ${timeZone}`);
		}
		return stats(await entries(store()), today);
	}
});
var sailing_wind_exports = __exportAll({ default: () => sailing_wind_default });
var sailing_wind_default = defineTool({
	title: "Wind off Richmond",
	description: "The next 12 hours of wind off Richmond, California, in knots, with gusts, direction and any weather alerts, from the National Weather Service. For practice, not for navigation.",
	annotations: {
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true
	},
	inputSchema: object({}),
	async execute() {
		const [{ store }, { wind }] = await Promise.all([import("./compiled-artifacts-shared-B9xct_ev.mjs"), import("./compiled-artifacts-shared-DgC1xCfU.mjs")]);
		const f = await wind(store(), "claude");
		return {
			source: "National Weather Service, weather.gov",
			readAt: new Date(f.at).toISOString(),
			hours: f.hours.map((h) => ({
				time: new Date(h.t).toLocaleString("en-US", {
					timeZone: "America/Los_Angeles",
					weekday: "short",
					hour: "numeric"
				}),
				knots: h.kn,
				gusts: h.gust,
				fromDegrees: h.from,
				visibilityMiles: h.miles,
				dark: h.dark
			})),
			alerts: f.alerts.map((a) => ({
				name: a.name,
				until: new Date(a.end).toISOString()
			}))
		};
	}
});
const module_0 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "sandbox.ts",
	"registryId": "eve:defaults",
	"revision": "eve:compiled-manifest-v54",
	"semanticRevision": "eve:default-sandbox:v1"
});
const module_1 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "tools/bash.ts",
	"registryId": "eve:defaults",
	"revision": "eve:compiled-manifest-v54"
});
const module_2 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "tools/edit_file.ts",
	"registryId": "eve:defaults",
	"revision": "eve:compiled-manifest-v54"
});
const module_3 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "tools/read_file.ts",
	"registryId": "eve:defaults",
	"revision": "eve:compiled-manifest-v54"
});
const module_4 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "tools/web_fetch.ts",
	"registryId": "eve:defaults",
	"revision": "eve:compiled-manifest-v54"
});
const module_5 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "tools/web_search.ts",
	"registryId": "eve:defaults",
	"revision": "eve:compiled-manifest-v54"
});
const module_6 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "tools/write_file.ts",
	"registryId": "eve:defaults",
	"revision": "eve:compiled-manifest-v54"
});
const module_7 = await loadFrameworkProgrammaticModule({
	"kind": "programmatic",
	"moduleId": "tools/agent.ts",
	"registryId": "eve:root-defaults",
	"revision": "eve:compiled-manifest-v54"
});
const module_8 = memoizeModuleNamespaceFactories(interopAuthoredModuleNamespace(sailing_log_exports));
const module_9 = memoizeModuleNamespaceFactories(interopAuthoredModuleNamespace(sailing_stats_exports));
const module_10 = memoizeModuleNamespaceFactories(interopAuthoredModuleNamespace(sailing_wind_exports));
const modulesByNode = await resolveEntryChannelModules({ "__root__": {
	"channels/app.ts": rootChannelModules["channels/app.ts"],
	"channels/eve.ts": rootChannelModules["channels/eve.ts"],
	"channels/mcp.ts": rootChannelModules["channels/mcp.ts"],
	"eve:root-defaults:channels/home.ts": rootChannelModules["eve:root-defaults:channels/home.ts"],
	"eve:defaults:sandbox.ts": module_0,
	"eve:defaults:tools/bash.ts": module_1,
	"eve:defaults:tools/edit_file.ts": module_2,
	"eve:defaults:tools/read_file.ts": module_3,
	"eve:defaults:tools/web_fetch.ts": module_4,
	"eve:defaults:tools/web_search.ts": module_5,
	"eve:defaults:tools/write_file.ts": module_6,
	"eve:root-defaults:tools/agent.ts": module_7,
	"tools/sailing_log.ts": module_8,
	"tools/sailing_stats.ts": module_9,
	"tools/sailing_wind.ts": module_10
} }, [
	["__root__", "channels/app.ts"],
	["__root__", "channels/eve.ts"],
	["__root__", "eve:root-defaults:channels/home.ts"],
	["__root__", "channels/mcp.ts"]
]);
const createAgentEntry = (data) => assembleStaticAgentEntry(data, modulesByNode);
export { createAgentEntry };
