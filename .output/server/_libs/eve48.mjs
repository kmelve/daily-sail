const FRAMEWORK_CHANNEL_KINDS = /* @__PURE__ */ new Set([
	`http`,
	`schedule`,
	`subagent`
]);
function isInstrumentationChannelKind(e) {
	return e.startsWith(`channel:`) || FRAMEWORK_CHANNEL_KINDS.has(e);
}
function normalizeInstrumentationChannelKind(e) {
	return e !== void 0 && isInstrumentationChannelKind(e) ? e : `unknown`;
}
export { isInstrumentationChannelKind, normalizeInstrumentationChannelKind };
