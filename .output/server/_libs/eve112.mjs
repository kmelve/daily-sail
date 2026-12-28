import { isDefinedModel } from "./eve37.mjs";
const EXPLICIT_REASONING_LEVELS = [
	`none`,
	`minimal`,
	`low`,
	`medium`,
	`high`,
	`xhigh`
];
function formatLanguageModelGatewayId(e) {
	if (typeof e == `string`) return e;
	if (isDefinedModel(e)) return e.id;
	let t = e.provider.split(`.`)[0];
	return t === `gateway` && e.modelId.includes(`/`) ? e.modelId : `${t}/${e.modelId.replace(/^(claude-[a-z]+-\d+)-(\d+)$/, `$1.$2`)}`;
}
function isRuntimeLanguageModel(e) {
	return typeof e != `object` || !e ? !1 : (e.specificationVersion === `v2` || e.specificationVersion === `v3` || e.specificationVersion === `v4`) && typeof e.provider == `string` && typeof e.modelId == `string` && typeof e.doGenerate == `function` && typeof e.doStream == `function`;
}
function toAiSdkLanguageModel(e) {
	return e;
}
function isAgentReasoningDefinition(e) {
	return typeof e == `string` && (e === `provider-default` || EXPLICIT_REASONING_LEVELS.includes(e));
}
export { EXPLICIT_REASONING_LEVELS, formatLanguageModelGatewayId, isAgentReasoningDefinition, isRuntimeLanguageModel, toAiSdkLanguageModel };
