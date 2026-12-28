import { fileURLToPath } from "url";
import { createRequire } from "module";
import n from "path";
import { o } from "./eve258.mjs";
import { b, m, x, y } from "./eve193.mjs";
createRequire(import.meta.url);
const a = fileURLToPath(import.meta.url);
n.dirname(a);
var l = m((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getMachineId = void 0;
	var r = o(), o$1 = (x(), y(b));
	e.getMachineId = async function() {
		try {
			let e = (await (0, r.execAsync)(`ioreg -rd1 -c "IOPlatformExpertDevice"`)).stdout.split(`
`).find((e) => e.includes(`IOPlatformUUID`));
			if (!e) return;
			let o = e.split(`" = "`);
			if (o.length === 2) return o[1].slice(0, -1);
		} catch (e) {
			o$1.diag.debug(`error reading machine id: ${e}`);
		}
	};
})();
export { l };
