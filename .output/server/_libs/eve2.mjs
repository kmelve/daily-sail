import { eveGlobal } from "./eve.mjs";
const keyRegistry = eveGlobal(`eve.context-key-registry`, () => /* @__PURE__ */ new Map());
var ContextKey = class {
	name;
	codec;
	constructor(e, t = {}) {
		this.name = e, this.codec = t.codec;
		let n = keyRegistry.get(e);
		if (n !== void 0 && n.codec === void 0 != (this.codec === void 0)) throw Error(`ContextKey name collision: "${e}" is already registered ${n.codec ? `with` : `without`} a codec, but a key ${this.codec ? `with` : `without`} a codec is being registered under the same name. This silently breaks context serialization — use a distinct name.`);
		keyRegistry.set(e, this);
	}
};
function resolveKey(e) {
	return keyRegistry.get(e);
}
export { ContextKey, resolveKey };
