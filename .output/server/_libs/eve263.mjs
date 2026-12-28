import { fileURLToPath } from "url";
import { createRequire } from "module";
import n from "path";
import { o } from "./eve258.mjs";
import { b, f, m, x, y } from "./eve193.mjs";
createRequire(import.meta.url);
const l = fileURLToPath(import.meta.url);
n.dirname(l);
var u = m((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.getMachineId = void 0;
	var a = f(`process`), o$1 = o(), i = (x(), y(b));
	e.getMachineId = async function() {
		let e = `%windir%\\System32\\REG.exe`;
		a.arch === `ia32` && `PROCESSOR_ARCHITEW6432` in a.env && (e = `%windir%\\sysnative\\cmd.exe /c ` + e);
		try {
			let a = (await (0, o$1.execAsync)(`${e} QUERY HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Cryptography /v MachineGuid`)).stdout.split(`REG_SZ`);
			if (a.length === 2) return a[1].trim();
		} catch (e) {
			i.diag.debug(`error reading machine id: ${e}`);
		}
	};
})();
export { u };
