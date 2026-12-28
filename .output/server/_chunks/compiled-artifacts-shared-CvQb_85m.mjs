import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { createHash, randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { gunzipSync, gzipSync } from "node:zlib";
import { isPreview } from "./compiled-artifacts-shared-D-d0Ahy4.mjs";
import { BlobError, BlobPreconditionFailedError, get, put } from "../_libs/vercel__blob.mjs";
const __filename = fileURLToPath(import.meta.url);
dirname(__filename);
createRequire(import.meta.url);
const TRIES = 25, pause = (ms) => new Promise((r) => setTimeout(r, ms));
function storeOn(files) {
	const kept = /* @__PURE__ */ new Map();
	async function load(name) {
		const had = kept.get(name), got = await files.get(name, had?.etag);
		if (!got) {
			kept.delete(name);
			return null;
		}
		if (!got.body && had) return had;
		const now = {
			etag: got.etag,
			text: gunzipSync(got.body).toString()
		};
		kept.set(name, now);
		return now;
	}
	return {
		async read(name, empty) {
			const f = await load(name);
			return f ? JSON.parse(f.text) : empty;
		},
		async change(name, empty, edit) {
			for (let i = 0; i < TRIES; i++) {
				const f = await load(name);
				if (!f) {
					await files.put(name, gzipSync(JSON.stringify(empty)), null);
					continue;
				}
				const doc = JSON.parse(f.text), result = edit(doc), text = JSON.stringify(doc);
				if (text === f.text || await files.put(name, gzipSync(text), f.etag)) return result;
				await pause(Math.random() * Math.min(400, 30 * (i + 1)));
			}
			throw new Error(`${name} kept changing.`);
		}
	};
}
const blobFiles = {
	async get(name, known) {
		const r = await get(name, {
			access: "private",
			useCache: false,
			...known ? { ifNoneMatch: known } : {}
		});
		if (!r) return null;
		if (r.statusCode === 304) return {
			etag: known,
			body: null
		};
		return {
			etag: r.blob.etag,
			body: Buffer.from(await new Response(r.stream).arrayBuffer())
		};
	},
	async put(name, body, etag) {
		try {
			await put(name, body, {
				access: "private",
				contentType: "application/gzip",
				addRandomSuffix: false,
				...etag ? {
					allowOverwrite: true,
					ifMatch: etag
				} : {}
			});
			return true;
		} catch (e) {
			if (e instanceof BlobPreconditionFailedError) return false;
			if (!etag && e instanceof BlobError && await blobFiles.get(name)) return false;
			throw e;
		}
	}
};
function folderFiles(dir) {
	mkdirSync(dir, { recursive: true });
	const look = (name) => {
		try {
			const body = readFileSync(join(dir, name));
			return {
				etag: createHash("md5").update(body).digest("hex"),
				body
			};
		} catch {
			return null;
		}
	};
	return {
		async get(name, known) {
			const f = look(name);
			return f && f.etag === known ? {
				etag: known,
				body: null
			} : f;
		},
		async put(name, body, etag) {
			if ((look(name)?.etag ?? null) !== etag) return false;
			const t = join(dir, "." + randomUUID());
			writeFileSync(t, body);
			renameSync(t, join(dir, name));
			return true;
		}
	};
}
const apart = (files) => ({
	get: (name, known) => files.get(`preview/${name}`, known),
	put: (name, body, etag) => files.put(`preview/${name}`, body, etag)
});
let ours = null;
const store = () => ours ??= storeOn(process.env.LOCAL_STORE && !process.env.VERCEL ? folderFiles(process.env.LOCAL_STORE) : isPreview() ? apart(blobFiles) : blobFiles);
const signIns = (s, edit) => s.change("sign-ins", {
	spent: {},
	codes: {}
}, (d) => {
	const now = Date.now() / 1e3;
	for (const k in d.spent) if (d.spent[k].exp < now - 86400) delete d.spent[k];
	for (const k in d.codes) if (d.codes[k].exp < now) delete d.codes[k];
	return edit(d);
});
function spendOnce(s, jti, exp) {
	const by = randomUUID();
	return signIns(s, (d) => (d.spent[jti] ??= {
		exp,
		by
	}).by === by);
}
export { apart, blobFiles, folderFiles, signIns, spendOnce, store, storeOn };
