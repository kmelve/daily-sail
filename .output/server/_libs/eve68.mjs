const WARN_ONCE = Symbol.for(`eve.toolModelOutput.warnOnce`);
const CALL_SANDBOX = Symbol.for(`eve.toolModelOutput.callSandbox`);
function getCallSandbox(e) {
	let t = e[CALL_SANDBOX];
	return t === void 0 ? e.getSandbox() : t();
}
function defaultToolModelOutput(e) {
	return typeof e == `string` ? {
		type: `text`,
		value: e
	} : {
		type: `json`,
		value: e ?? null
	};
}
export { CALL_SANDBOX, WARN_ONCE, defaultToolModelOutput, getCallSandbox };
