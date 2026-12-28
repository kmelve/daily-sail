import { readImageDimensions } from "./eve40.mjs";
import { streamToBuffer } from "./eve99.mjs";
import { constants, inflateSync } from "node:zlib";
function readMediaMetadata(e, t) {
	let n = {
		mediaType: t,
		size: e.byteLength
	};
	if (t.startsWith(`image/`)) {
		let t = readImageDimensions(e);
		return t === void 0 ? n : {
			...n,
			...t
		};
	}
	if (t === `application/pdf` && e.byteLength <= 20971520) {
		let t = function(e) {
			let t = Buffer.from(e.buffer, e.byteOffset, e.byteLength);
			let n = t.toString(`latin1`);
			let r = countPageObjects(n) || function(e, t) {
				let n = /\/Type\s*\/ObjStm(?![A-Za-z])/g;
				let r = 0;
				let i = 0;
				let a = 16777216;
				for (let o = n.exec(t); o !== null; o = n.exec(t)) {
					if (++i > 1e4) return 0;
					let s = t.indexOf(`stream`, o.index);
					let c = t.indexOf(`endstream`, s);
					if (s < 0 || c < 0) return 0;
					n.lastIndex = c;
					let l = s + (t.startsWith(`stream\r
`, s) ? 8 : 7);
					try {
						let t = inflateSync(e.subarray(l, c), {
							finishFlush: constants.Z_SYNC_FLUSH,
							maxOutputLength: a
						});
						a -= t.byteLength, r += countPageObjects(t.toString(`latin1`));
					} catch {
						return 0;
					}
				}
				return r;
			}(t, n);
			return r > 0 ? r : void 0;
		}(e);
		return t === void 0 ? n : {
			...n,
			pages: t
		};
	}
	return n;
}
function countPageObjects(e) {
	return e.match(/\/Type\s*\/Page(?![A-Za-z])/g)?.length ?? 0;
}
async function readSandboxFileBounded(e, t, n) {
	let r = await e.readFile({ path: t });
	if (r === null) return null;
	let i = !1;
	return {
		bytes: await streamToBuffer(r, {
			maxBytes: n,
			onOverflow: () => {
				i = !0;
			}
		}),
		overflowed: i
	};
}
export { readMediaMetadata, readSandboxFileBounded };
