async function streamToBuffer(e, t) {
	let n = t?.maxBytes;
	let r = [];
	let i = 0;
	let a = e.getReader();
	try {
		for (;;) {
			let { done: e, value: o } = await a.read();
			if (e) break;
			if (n !== void 0 && i + o.byteLength > n) {
				let e = n - i;
				e > 0 && r.push(o.subarray(0, e)), i = n, t?.onOverflow?.(), await a.cancel().catch(() => {});
				break;
			}
			r.push(o), i += o.byteLength;
		}
	} finally {
		a.releaseLock();
	}
	return Buffer.concat(r, i);
}
function bufferToStream(e) {
	return new ReadableStream({ start(t) {
		t.enqueue(e), t.close();
	} });
}
export { bufferToStream, streamToBuffer };
