import { WEB_SEARCH_TOOL_BRAND } from "./eve54.mjs";
import { validateWebSearchSelectionWithOptions } from "./eve102.mjs";
import { frameworkTool } from "./eve103.mjs";
function webSearch(e) {
	let t = validateWebSearchSelectionWithOptions({
		...e,
		kind: "eve:web-search-tool"
	}, `Invalid webSearch():`);
	let n = frameworkTool({
		kind: "eve:web-search-tool",
		provider: t.provider,
		...t.fallback !== void 0 && { fallback: t.fallback },
		...t.providerOptions !== void 0 && { providerOptions: t.providerOptions }
	});
	return Object.defineProperty(n, WEB_SEARCH_TOOL_BRAND, { value: !0 }), n;
}
const defaultWebSearch = webSearch({ provider: `parallel` });
export { defaultWebSearch, webSearch };
