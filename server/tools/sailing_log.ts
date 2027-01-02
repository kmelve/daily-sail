import { z } from "zod";
import { known, WORDS } from "../lib/known";
import { entries, newsSince } from "../lib/log";
import { brief, labels } from "../lib/stats";
import { tool } from "../lib/tool";
import { whose } from "../lib/whose";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export default tool({
  name: "sailing_log",
  title: "Sailing log",
  description: "The entries in your crew's sailing log for a range of days: lessons, daily laps with times, realistic laps with the wind, small games and exercises off the screen. At most 300 entries, the newest first. To notice a new sail without events, keep `latest` from an answer and give it as `after` the next time: you get only what was handed in since, also when it was sailed earlier. Every 15 minutes is often enough. " + WORDS,
  world: false,
  input: z.object({ from: day.optional().describe("First day, YYYY-MM-DD"), to: day.optional().describe("Last day, YYYY-MM-DD"), who: z.string().max(24).optional().describe("One person in the crew, by the name sailing_stats gives"), after: z.number().int().min(0).optional().describe("The `latest` of an earlier answer: only what came in after that") }),
  async run({ from, to, who, after }, me, { s }) {
    const { crew, names } = await whose(s, me), called = labels(names), id = who && Object.keys(called).find((k) => called[k].toLowerCase() === who.trim().toLowerCase());
    if (who && !id) throw new Error(`Nobody by that name. The crew is ${Object.values(called).join(", ")}.`);
    const { rev: latest, list: fresh } = await newsSince(s, crew, after ?? Infinity), days = after === undefined ? await entries(s, crew, from, to) : fresh.map((r) => r.entry).filter((e) => (!from || e.date >= from) && (!to || e.date <= to));
    const list = days.filter((e) => !id || e.who === id || e.who === "both").reverse();
    return { latest, found: list.length, entries: list.slice(0, 300).map((e) => brief(known(e), (w) => w === "both" ? "everyone" : called[w] ?? "someone who left")) };
  },
});
