const SELECTOR = Symbol.for(`eve.sandbox-selector`);
function defineSandbox(e) {
	return Object.defineProperty(e, SELECTOR, { value: !0 }), e;
}
export { defineSandbox };
