import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { createRequire } from "node:module";
const __filename = fileURLToPath(import.meta.url);
dirname(__filename);
createRequire(import.meta.url);
const ID = /^(\d{4}-\d{2}-\d{2})-[a-z0-9-]{1,60}-(knut|olga|both)$/;
const isDay = (d) => {
	const t = Date.parse(d + "T00:00:00Z");
	return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === d;
};
function refuse(change, me) {
	const { id, entry } = change ?? {};
	const m = typeof id === "string" ? ID.exec(id) : null;
	if (!m || !isDay(m[1])) return "bad_id";
	if (m[2] !== me && m[2] !== "both") return "not_yours";
	if (entry === null) return null;
	if (typeof entry !== "object" || Array.isArray(entry)) return "bad_entry";
	if (entry.date !== m[1] || entry.who !== m[2] || typeof entry.kind !== "string" || entry.kind.length > 20) return "bad_entry";
	if (JSON.stringify(entry).length > 4e4) return "too_big";
	return null;
}
const EMPTY = {
	rev: 0,
	rows: {}
};
async function write(s, changes, me) {
	const refused = [], good = [];
	for (const c of changes) {
		const why = refuse(c, me);
		if (why) refused.push({
			id: String(c?.id).slice(0, 100),
			why
		});
		else good.push(c);
	}
	if (good.length) await s.change("log", EMPTY, (d) => {
		for (const { id, entry } of good) {
			if (id in d.rows ? JSON.stringify(d.rows[id].entry) === JSON.stringify(entry) : !entry) continue;
			d.rows[id] = {
				rev: ++d.rev,
				entry
			};
		}
	});
	return {
		saved: good.map((c) => c.id),
		refused
	};
}
async function since(s, rev) {
	const d = await s.read("log", EMPTY);
	return {
		rev: d.rev,
		changes: Object.entries(d.rows).filter(([, r]) => r.rev > rev).sort((a, b) => a[1].rev - b[1].rev).map(([id, r]) => ({
			id,
			entry: r.entry
		}))
	};
}
async function entries(s, from = "2000-01-01", to = "2100-01-01") {
	const d = await s.read("log", EMPTY);
	return Object.keys(d.rows).sort().flatMap((id) => {
		const e = d.rows[id].entry;
		return e && e.date >= from && e.date <= to ? [e] : [];
	});
}
export { entries, refuse, since, write };
