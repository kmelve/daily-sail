import { formatLanguageModelGatewayId, isAgentReasoningDefinition, isRuntimeLanguageModel, toAiSdkLanguageModel } from "./eve112.mjs";
import { isDefinedModel } from "./eve37.mjs";
function isRecord(e) {
	return typeof e == `object` && !!e && !Array.isArray(e);
}
function isTurnModel(e) {
	return typeof e == `string` ? e.trim().length > 0 : isRuntimeLanguageModel(e) || isDefinedModel(e);
}
function isModelSelection(e) {
	return isTurnModel(e) || isRecord(e) && isTurnModel(e.model) && e.experimental === void 0 && (e.reasoning === void 0 || isAgentReasoningDefinition(e.reasoning)) && (e.modelContextWindowTokens === void 0 || Number.isInteger(e.modelContextWindowTokens) && e.modelContextWindowTokens > 0) && (e.modelOptions === void 0 || isRecord(e.modelOptions));
}
function isModelOption(e) {
	return typeof e == `string` ? e.trim().length > 0 : isRecord(e) && typeof e.description == `string` && e.description.trim().length > 0 && isModelSelection({
		...e,
		description: void 0
	});
}
function isModelOptions(e) {
	return isRecord(e) && Object.values(e).every(isModelOption);
}
function normalizeModelSelection(e) {
	if (!isSelectionObject(e)) return e;
	let { model: t, ...n } = e;
	return Object.values(n).every((e) => e === void 0) ? t : e;
}
function normalizeModelOptions(e) {
	return Object.entries(e).map(([e, t]) => {
		if (typeof t == `string`) return {
			description: t,
			key: e,
			selection: e
		};
		let { description: n, ...r } = t;
		return {
			description: n,
			key: e,
			selection: normalizeModelSelection(r)
		};
	});
}
function selectionModel(e) {
	return isSelectionObject(e) ? e.model : e;
}
function isSelectionObject(e) {
	return typeof e != `string` && !isRuntimeLanguageModel(e) && !isDefinedModel(e);
}
function configuredModelIdOf(e) {
	if (typeof e == `string`) return e;
	if (isDefinedModel(e)) return e.id;
	if (isRuntimeLanguageModel(e)) return formatLanguageModelGatewayId(e) ?? e.modelId;
}
function matchConfiguredModel(e, t, n) {
	if (isDefinedModel(e)) return n?.allowDefinedModel !== !1 && e.id === t.id ? e : void 0;
	if (isRuntimeLanguageModel(e)) return t.source !== void 0 || formatLanguageModelGatewayId(e) === t.id || e.modelId === t.id ? toAiSdkLanguageModel(e) : void 0;
}
export { configuredModelIdOf, isModelOptions, matchConfiguredModel, normalizeModelOptions, selectionModel };
