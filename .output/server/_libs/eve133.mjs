import { createDefaultEveChannel } from "./eve130.mjs";
import { home_channel_default } from "./eve131.mjs";
function createDefaultRootChannels() {
	return {
		eve: createDefaultEveChannel(),
		home: home_channel_default
	};
}
async function resolveInProcessHttpChannels(e) {
	let t = e.channels?.() ?? [];
	let n = t.some((e) => e.name === `eve`);
	let r = t.some((e) => e.name === `home`);
	if (n && r) return t;
	let { resolveChannelsFromConfig: i } = await import("./_27.mjs");
	let a = createDefaultRootChannels();
	let o = {};
	return n || (o.eve = a.eve), r || (o.home = a.home), [...t, ...i(o, e.name ?? e.id)];
}
export { createDefaultRootChannels, resolveInProcessHttpChannels };
