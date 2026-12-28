import { fileURLToPath } from "url";
import { createRequire } from "module";
import n from "path";
import { b, m, x, y } from "./eve193.mjs";
createRequire(import.meta.url);
const o = fileURLToPath(import.meta.url);
n.dirname(o);
var r = m((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getMachineId = void 0;
	var t = (x(), y(b));
	e.getMachineId = async function() {
		t.diag.debug(`could not read machine-id: unsupported platform`);
	};
})();
export { r };
