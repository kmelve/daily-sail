// Streaks and bests, counted the way the game counts them.
import type { Entry } from "./log";
import { aside, goalOf, streak as run, tally } from "../../game/points.js";
import { BADGES, badges, match, rank, week } from "../../game/ranks.js";

export const shift = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
/** Today's date where they sail, or in the time zone the asker names. */
export const dayIn = (zone: string, now = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** Days in a row with something done by anyone in the crew, counted by the game's own file. */
export const streak = (list: Entry[], today: string): number => run(list, today);
const did = (p: string) => (e: Entry) => e.who === p || e.who === "both";
const time = (ms: unknown) => (typeof ms === "number" ? `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}` : null);
/** An entry without the lap's track, which is only of use to the game. */
export const brief = ({ track, ms, par, ...rest }: Entry, called: (who: string) => string = (w) => w) => ({ ...rest, who: called(rest.who), ...(ms === undefined ? {} : { time: time(ms) }), ...(par ? { parSeconds: par } : {}) });

/** What to call each person. Two people with one name get a number, so nobody's points end up with somebody else. */
export function labels(names: Record<string, string>) {
  const used = new Set<string>(), out: Record<string, string> = {};
  for (const [id, n] of Object.entries(names)) { let l = n, i = 2; while (used.has(l.toLowerCase())) l = `${n} ${i++}`; used.add(l.toLowerCase()); out[id] = l; }
  return out;
}
export function stats(list: Entry[], today: string, names: Record<string, string>) {
  const all = list, ids = Object.keys(names), called = labels(names); list = list.filter((e) => !aside(e));
  const laps = list.filter((e) => e.kind === "lap");
  // A race is a day when two or more sailed the same daily course.
  const races = [...new Set(laps.map((e) => e.date))].sort().map((date) => {
    const rows = ids.map((id) => ({ name: called[id], ms: laps.find((e) => e.date === date && e.who === id)?.ms })).filter((r): r is { name: string; ms: number } => typeof r.ms === "number").sort((a, b) => a.ms - b.ms);
    return rows.length < 2 ? null : { date, winner: rows[0].ms === rows[1].ms ? "tie" : rows[0].name, times: Object.fromEntries(rows.map((r) => [r.name, time(r.ms)])) };
  }).filter((r) => r !== null);
  const m = match(all, ids, today), rows = (w: any) => w && { ...w, rows: w.rows.map((r: any) => ({ ...r, who: called[r.who] ?? r.who })), winner: w.winner && (called[w.winner] ?? w.winner) };
  return {
    today, streakDays: streak(list, today), daysLogged: new Set(list.map((e) => e.date)).size,
    races: { sailed: races.length, won: Object.fromEntries(ids.map((id) => [called[id], races.filter((r) => r.winner === called[id]).length])), latest: races.at(-1) ?? null },
    weekTogether: week(all, ids, today), weeklyMatch: m && { ...m, now: rows(m.now), last: rows(m.last) },
    people: Object.fromEntries(ids.map((p) => {
      const mine = list.filter(did(p)), lap = laps.filter(did(p));
      const best: Record<string, { score: number; of: number; date: string }> = {};
      for (const e of mine) if (e.kind === "game" && typeof e.game === "string" && typeof e.score === "number" && typeof e.of === "number" && (!best[e.game] || e.score / e.of > best[e.game].score / best[e.game].of)) best[e.game] = { score: e.score, of: e.of, date: e.date };
      const at = rank(all, p), has: Map<string, string> = badges(all, p);
      return [called[p], {
        rank: at.name, badges: BADGES.filter((b: any) => has.has(b.key)).map((b: any) => ({ name: b.name, for: b.how, since: has.get(b.key) })), nextRank: at.next,
        points: (({ today: day, week, all: total, goal, reached }) => ({ today: day, goalToday: goal, goalReached: reached, thisWeek: week, allTime: total }))(tally(all, p, today)), dailyGoal: goalOf(all, p, today).name,
        loggedToday: mine.some((e) => e.date === today), daysLogged: new Set(mine.map((e) => e.date)).size, lastDay: mine.map((e) => e.date).sort().at(-1) ?? null,
        lessonsDone: [...new Set(mine.filter((e) => e.kind === "lesson" && e.lesson).map((e) => String(e.lesson)))],
        dailyLaps: lap.length, realisticLaps: mine.filter((e) => e.kind === "real").length, smallGameBests: best,
      }];
    })),
  };
}
