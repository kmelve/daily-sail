// How often Daily sail is opened, and which sails are started and finished. Only counts: the phone sends one of the words below and nothing
// else, so no two of them can be put together, and who it was isn't in there. It goes to Cloudflare's Analytics Engine, which keeps it for
// three months. docs/how-it-runs.md says how to read it. A phone that asks not to be tracked isn't counted.
import { GAMES } from "../../game/games.js";
import { LESSONS } from "../../game/lessons.js";

/** What can be sailed or played. */
export const WHAT = new Set<string>(["daily", "realistic", "past", "harbor", "race", "dare", ...LESSONS.map((l: { key: string }) => "lesson-" + l.key), ...GAMES.map((g: { key: string }) => "game-" + g.key), "game-again"]);
const VIEW = new Set(["blood", "webgl", "chart"]), SIZE = new Set(["phone", "tablet", "computer"]), yes = (v: unknown) => typeof v === "boolean" ? (v ? "yes" : "no") : null;
export interface Dataset { writeDataPoint(point: { indexes: [string]; blobs: string[] }): void }

/** The line that's written down, or null for anything that isn't on the list. The places stay the same, because the questions in the docs go by them:
 *  what happened, what it was about, and then first this visit (a start), or Home Screen, size and been here before (an opening). */
export function lineOf(b: any): string[] | null {
  if (!b || typeof b !== "object") return null;
  if (b.did === "open") { const home = yes(b.home), before = yes(b.before); return home && before && SIZE.has(b.size) ? ["open", "", "", home, b.size, before] : null; }
  if (b.did === "view") return VIEW.has(b.what) ? ["view", b.what, "", "", "", ""] : null;
  if (b.did === "start") { const first = yes(b.first); return first && WHAT.has(b.what) ? ["start", b.what, first, "", "", ""] : null; }
  return b.did === "finish" && WHAT.has(b.what) ? ["finish", b.what, "", "", "", ""] : null;
}
/** A browser can ask not to be tracked in two ways. */
export const asksNot = (r: Request) => r.headers.get("sec-gpc") === "1" || r.headers.get("dnt") === "1";
/** A preview has nowhere to write to, and neither has a copy on your own computer. */
export function tally(to: Dataset | undefined, line: string[]) { try { to?.writeDataPoint({ indexes: [line[0]!], blobs: line }); } catch (e) { console.error(e); } }
