import { fileURLToPath } from "url";
import { createRequire } from "module";
import n from "path";
import { b, f, m, x, y } from "./eve193.mjs";
createRequire(import.meta.url);
const o = fileURLToPath(import.meta.url);
n.dirname(o);
var l = m((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getMachineId = void 0;
	var t = f(`fs`), a = (x(), y(b));
	e.getMachineId = async function() {
		for (let e of [`/etc/machine-id`, `/var/lib/dbus/machine-id`]) try {
			return (await t.promises.readFile(e, { encoding: `utf8` })).trim();
		} catch (e) {
			a.diag.debug(`error reading machine id: ${e}`);
		}
	};
})();
export { l };
