import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { createRequire } from "node:module";
import { PEOPLE } from "./compiled-artifacts-shared-D-d0Ahy4.mjs";
const __filename = fileURLToPath(import.meta.url);
dirname(__filename);
createRequire(import.meta.url);
const shift = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const dayIn = (zone, now = Date.now()) => new Intl.DateTimeFormat("en-CA", {
	timeZone: zone,
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
}).format(now);
function streak(list, today) {
	const days = new Set(list.map((e) => e.date));
	let n = 0, missed = 99, day = days.has(today) ? today : shift(today, -1);
	for (let i = 0; i < 5e3; i++, day = shift(day, -1)) {
		missed++;
		if (days.has(day)) n++;
		else if (missed >= 7 && days.has(shift(day, -1))) missed = 0;
		else break;
	}
	return n;
}
const did = (p) => (e) => e.who === p || e.who === "both";
const time = (ms) => typeof ms === "number" ? `${Math.floor(ms / 6e4)}:${String(Math.floor(ms % 6e4 / 1e3)).padStart(2, "0")}` : null;
const brief = ({ track, ms, par, ...rest }) => ({
	...rest,
	...ms === void 0 ? {} : { time: time(ms) },
	...par ? { parSeconds: par } : {}
});
function stats(list, today) {
	const laps = list.filter((e) => e.kind === "lap");
	const races = [...new Set(laps.map((e) => e.date))].map((date) => {
		const of = (p) => laps.find((e) => e.date === date && e.who === p)?.ms, k = of("knut"), o = of("olga");
		return k === void 0 || o === void 0 ? null : {
			date,
			winner: k === o ? "tie" : k < o ? "knut" : "olga",
			knut: time(k),
			olga: time(o)
		};
	}).filter((r) => r !== null);
	return {
		today,
		streakDays: streak(list, today),
		daysLogged: new Set(list.map((e) => e.date)).size,
		races: {
			sailed: races.length,
			knutWon: races.filter((r) => r.winner === "knut").length,
			olgaWon: races.filter((r) => r.winner === "olga").length,
			latest: races.at(-1) ?? null
		},
		people: Object.fromEntries(PEOPLE.map((p) => {
			const mine = list.filter(did(p)), lap = laps.filter(did(p));
			const best = {};
			for (const e of mine) if (e.kind === "game" && typeof e.game === "string" && typeof e.score === "number" && typeof e.of === "number" && (!best[e.game] || e.score / e.of > best[e.game].score / best[e.game].of)) best[e.game] = {
				score: e.score,
				of: e.of,
				date: e.date
			};
			return [p, {
				loggedToday: mine.some((e) => e.date === today),
				daysLogged: new Set(mine.map((e) => e.date)).size,
				lastDay: mine.map((e) => e.date).sort().at(-1) ?? null,
				lessonsDone: [...new Set(mine.filter((e) => e.kind === "lesson" && e.lesson).map((e) => String(e.lesson)))],
				dailyLaps: lap.length,
				realisticLaps: mine.filter((e) => e.kind === "real").length,
				smallGameBests: best
			}];
		}))
	};
}
export { brief, dayIn, shift, stats, streak };
