import { bytesToBase64 } from "./eve43.mjs";
import { nodeBuiltin } from "./eve5.mjs";
const nodeCrypto = nodeBuiltin(`node:crypto`);
const words = (e) => Uint32Array.from({ length: e.length / 8 }, (t, n) => Number.parseInt(e.slice(n * 8, n * 8 + 8), 16));
const K = words(`428a2f9871374491b5c0fbcfe9b5dba53956c25b59f111f1923f82a4ab1c5ed5d807aa9812835b01243185be550c7dc372be5d7480deb1fe9bdc06a7c19bf174e49b69c1efbe47860fc19dc6240ca1cc2de92c6f4a7484aa5cb0a9dc76f988da983e5152a831c66db00327c8bf597fc7c6e00bf3d5a7914706ca63511429296727b70a852e1b21384d2c6dfc53380d13650a7354766a0abb81c2c92e92722c85a2bfe8a1a81a664bc24b8b70c76c51a3d192e819d6990624f40e3585106aa07019a4c1161e376c082748774c34b0bcb5391c0cb34ed8aa4a5b9cca4f682e6ff3748f82ee78a5636f84c878148cc7020890befffaa4506cebbef9a3f7c67178f2`);
const INITIAL_HASH = words(`6a09e667bb67ae853c6ef372a54ff53a510e527f9b05688c1f83d9ab5be0cd19`);
const encoder = new TextEncoder();
const rotr = (e, t) => e >>> t | e << 32 - t;
function sha256Bytes(e) {
	let t = new Uint8Array(Math.ceil((e.length + 9) / 64) * 64);
	t.set(e), t[e.length] = 128;
	let n = new DataView(t.buffer);
	n.setUint32(t.length - 8, Math.floor(e.length / 536870912)), n.setUint32(t.length - 4, e.length << 3);
	let r = INITIAL_HASH.slice();
	let i = /* @__PURE__ */ new Uint32Array(64);
	for (let e = 0; e < t.length; e += 64) {
		for (let t = 0; t < 16; t++) i[t] = n.getUint32(e + t * 4);
		for (let e = 16; e < 64; e++) {
			let t = i[e - 15];
			let n = i[e - 2];
			let r = rotr(t, 7) ^ rotr(t, 18) ^ t >>> 3;
			let a = rotr(n, 17) ^ rotr(n, 19) ^ n >>> 10;
			i[e] = i[e - 16] + r + i[e - 7] + a;
		}
		let [t, a, o, s, c, l, u, d] = [...r];
		for (let e = 0; e < 64; e++) {
			let n = d + (rotr(c, 6) ^ rotr(c, 11) ^ rotr(c, 25)) + (c & l ^ ~c & u) + K[e] + i[e];
			let r = (rotr(t, 2) ^ rotr(t, 13) ^ rotr(t, 22)) + (t & a ^ t & o ^ a & o);
			[d, u, l, c, s, o, a, t] = [
				u,
				l,
				c,
				s + n | 0,
				o,
				a,
				t,
				n + r | 0
			];
		}
		let f = [
			t,
			a,
			o,
			s,
			c,
			l,
			u,
			d
		];
		r.forEach((e, t) => r[t] = e + f[t]);
	}
	let a = /* @__PURE__ */ new DataView(/* @__PURE__ */ new ArrayBuffer(32));
	return r.forEach((e, t) => a.setUint32(t * 4, e)), new Uint8Array(a.buffer);
}
function sha256(e) {
	return sha256Bytes(encoder.encode(e));
}
const bytesToHex = (e) => Array.from(e, (e) => e.toString(16).padStart(2, `0`)).join(``);
const nodeDigest = (e, t) => nodeCrypto?.createHash(`sha256`).update(e).digest(t);
function sha256BytesHex(e) {
	if (nodeCrypto !== void 0) {
		let t = nodeCrypto.createHash(`sha256`);
		for (let n of e) t.update(n);
		return t.digest(`hex`);
	}
	let t = 0;
	for (let n of e) t += n.byteLength;
	let n = new Uint8Array(t);
	let r = 0;
	for (let t of e) n.set(t, r), r += t.byteLength;
	return bytesToHex(sha256Bytes(n));
}
function sha256Hex(e) {
	return nodeDigest(e, `hex`) ?? bytesToHex(sha256(e));
}
function sha256Base64Url(e) {
	return nodeDigest(e, `base64url`) ?? bytesToBase64(sha256(e)).replace(/\+/g, `-`).replace(/\//g, `_`).replace(/=+$/, ``);
}
export { sha256Base64Url, sha256BytesHex, sha256Hex };
