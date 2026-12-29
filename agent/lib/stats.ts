// Streaks and bests, counted the way the game counts them.
import type { Entry } from "./log";
import { aside, goalOf, streak as run, tally } from "../../game/points.js";
import { BADGES, badges, crew, match, rank, week } from "../../game/ranks.js";
import { PEOPLE, type Person } from "./config";

export const shift = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
/** Today's date where they sail, or in the time zone the asker names. */
export const dayIn = (zone: string, now = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** Days in a row with something done by either of them, counted by the game's own file. */
export const streak = (list: Entry[], today: string): number => run(list, today);
const did = (p: Person) => (e: Entry) => e.who === p || e.who === "both";
const time = (ms: unknown) => (typeof ms === "number" ? `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}` : null);
/** An entry without the lap's track, which is only of use to the game. */
export const brief = ({ track, ms, par, ...rest }: Entry) => ({ ...rest, ...(ms === undefined ? {} : { time: time(ms) }), ...(par ? { parSeconds: par } : {}) });

export function stats(list: Entry[], today: string) {
  const all = list; list = list.filter((e) => !aside(e));
  const laps = list.filter((e) => e.kind === "lap");
  const races = [...new Set(laps.map((e) => e.date))].map((date) => {
    const of = (p: Person) => laps.find((e) => e.date === date && e.who === p)?.ms as number | undefined, k = of("knut"), o = of("olga");
    return k === undefined || o === undefined ? null : { date, winner: k === o ? "tie" : k < o ? "knut" : "olga", knut: time(k), olga: time(o) };
  }).filter((r) => r !== null);
  return {
    today, streakDays: streak(list, today), daysLogged: new Set(list.map((e) => e.date)).size,
    races: { sailed: races.length, knutWon: races.filter((r) => r.winner === "knut").length, olgaWon: races.filter((r) => r.winner === "olga").length, latest: races.at(-1) ?? null },
    ...((names: string[]) => ({ weekTogether: week(all, names, today), weeklyMatch: match(all, names, today) }))(crew(all)),
    people: Object.fromEntries(PEOPLE.map((p) => {
      const mine = list.filter(did(p)), lap = laps.filter(did(p));
      const best: Record<string, { score: number; of: number; date: string }> = {};
      for (const e of mine) if (e.kind === "game" && typeof e.game === "string" && typeof e.score === "number" && typeof e.of === "number" && (!best[e.game] || e.score / e.of > best[e.game].score / best[e.game].of)) best[e.game] = { score: e.score, of: e.of, date: e.date };
      const at = rank(all, p), has: Map<string, string> = badges(all, p);
      return [p, {
        rank: at.name, badges: BADGES.filter((b: any) => has.has(b.key)).map((b: any) => ({ name: b.name, for: b.how, since: has.get(b.key) })), nextRank: at.next,
        points: (({ today: day, week, all: total, goal, reached }) => ({ today: day, goalToday: goal, goalReached: reached, thisWeek: week, allTime: total }))(tally(all, p, today)), dailyGoal: goalOf(all, p, today).name,
        loggedToday: mine.some((e) => e.date === today), daysLogged: new Set(mine.map((e) => e.date)).size, lastDay: mine.map((e) => e.date).sort().at(-1) ?? null,
        lessonsDone: [...new Set(mine.filter((e) => e.kind === "lesson" && e.lesson).map((e) => String(e.lesson)))],
        dailyLaps: lap.length, realisticLaps: mine.filter((e) => e.kind === "real").length, smallGameBests: best,
      }];
    })),
  };
}
