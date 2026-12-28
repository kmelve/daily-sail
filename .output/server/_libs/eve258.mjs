import { fileURLToPath } from "url";
import { createRequire } from "module";
import n from "path";
import { f, m } from "./eve193.mjs";
createRequire(import.meta.url);
const a = fileURLToPath(import.meta.url);
n.dirname(a);
var o = m((e) => {
	Object.defineProperty(e, "__esModule", { value: !0 }), e.execAsync = void 0;
	var t = f(`child_process`);
	e.execAsync = f(`util`).promisify(t.exec);
});
export { o };
