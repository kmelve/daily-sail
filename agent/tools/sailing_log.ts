import { defineTool } from "eve/tools";
import { z } from "zod";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export default defineTool({
  title: "Sailing log",
  description: "The entries in your crew's sailing log for a range of days: lessons, daily laps with times, realistic laps with the wind, small games and exercises off the screen. At most 300 entries, the newest first.",
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  inputSchema: z.object({ from: day.optional().describe("First day, YYYY-MM-DD"), to: day.optional().describe("Last day, YYYY-MM-DD"), who: z.string().max(24).optional().describe("One person in the crew, by the name sailing_stats gives") }),
  async execute({ from, to, who }, ctx) {
    const [{ whose }, { entries }, { brief, labels }] = await Promise.all([import("../lib/whose"), import("../lib/log"), import("../lib/stats")]);
    const { s, crew, names } = await whose(ctx), called = labels(names), id = who && Object.keys(called).find((k) => called[k].toLowerCase() === who.trim().toLowerCase());
    if (who && !id) throw new Error(`Nobody by that name. The crew is ${Object.values(called).join(", ")}.`);
    const list = (await entries(s, crew, from, to)).filter((e) => !id || e.who === id || e.who === "both").reverse();
    return { found: list.length, entries: list.slice(0, 300).map((e) => brief(e, (w) => w === "both" ? "everyone" : called[w] ?? "someone who left")) };
  },
});
