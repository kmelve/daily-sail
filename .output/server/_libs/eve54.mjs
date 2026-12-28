import { isObject } from "./eve19.mjs";
const WEB_SEARCH_FALLBACK_PROVIDERS = [
	`exa`,
	`parallel`,
	`browserbase`,
	`tako`
];
const WEB_SEARCH_PROVIDERS = [...WEB_SEARCH_FALLBACK_PROVIDERS, `native`];
const WEB_SEARCH_TOOL_BRAND = Symbol.for(`eve:web-search-tool-brand`);
const WEB_SEARCH_TOOL_DESCRIPTION = `Search the web for real-time information. Use this to find up-to-date information about current events, recent developments, or topics that may have changed since the knowledge cutoff.`;
function isWebSearchToolDefinition(e) {
	return isObject(e) && e.kind === `eve:web-search-tool`;
}
function isBrandedWebSearchTool(e) {
	return isWebSearchToolDefinition(e) && Reflect.get(e, WEB_SEARCH_TOOL_BRAND) === !0;
}
function assertWebSearchToolName(e) {
	if (e !== `web_search`) throw Error(`The webSearch() definition must be exported as "web_search", got "${e}".`);
}
function validateWebSearchSelection(e, t) {
	function fail(e) {
		throw Error(`${t} ${e}`);
	}
	function oneOf(e, t, n) {
		return typeof e != `string` && fail(`Expected a string, got ${typeof e}.`), t.includes(e) || fail(`Expected "${n}" to be one of: ${t.join(`, `)}.`), e;
	}
	isObject(e) || fail(`Expected an object.`);
	let { deferred: n, fallback: r, provider: i, providerOptions: a } = e;
	n !== void 0 && fail(`Provider tools can't be deferred: the provider has to see their definition. Remove "deferred".`);
	for (let t of Object.keys(e)) t !== `fallback` && t !== `kind` && t !== `provider` && t !== `providerOptions` && fail(`Unknown key "${t}".`);
	let o = oneOf(i, WEB_SEARCH_PROVIDERS, `provider`);
	let s = { provider: o };
	return r !== void 0 && (o !== `native` && fail(`"fallback" applies only to provider "native"; provider "${o}" serves every AI Gateway model.`), s.fallback = oneOf(r, WEB_SEARCH_FALLBACK_PROVIDERS, `fallback`)), a !== void 0 && (isObject(a) || fail(`Expected "providerOptions" to be an object.`), Object.keys(a).length > 0 && (s.providerOptions = a)), s;
}
function resolveWebSearchActivityLabel(e) {
	if (!isObject(e)) return `Search`;
	let t = isObject(e.action) ? e.action : void 0;
	let n = t?.queries;
	let r = Array.isArray(n) ? n.find((e) => typeof e == `string`) : t?.query ?? t?.url ?? t?.pattern;
	let i = e.query ?? e.objective ?? e.search_query ?? e.searchQuery ?? r;
	if (typeof i != `string` && typeof i != `number`) return `Search`;
	let a = String(i).trim();
	return a === `` ? `Search` : `Search ${a}`;
}
function resolveFrameworkToolFromUpstreamType(e) {
	switch (e) {
		case "web_search":
		case `web_search_20250305`:
		case `web_search_tool_result`:
		case `web_search_call.action.sources`: return "web_search";
		default: return null;
	}
}
export { WEB_SEARCH_TOOL_BRAND, WEB_SEARCH_TOOL_DESCRIPTION, assertWebSearchToolName, isBrandedWebSearchTool, isWebSearchToolDefinition, resolveFrameworkToolFromUpstreamType, resolveWebSearchActivityLabel, validateWebSearchSelection };
