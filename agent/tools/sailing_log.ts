import { defineTool } from "eve/tools";
import { z } from "zod";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export default defineTool({
  title: "Sailing log",
  description: "The entries in Knut and Olga's sailing log for a range of days: lessons, daily laps with times, realistic laps with the wind, small games and exercises off the screen. At most 300 entries, the newest first.",
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  inputSchema: z.object({ from: day.optional().describe("First day, YYYY-MM-DD"), to: day.optional().describe("Last day, YYYY-MM-DD"), who: z.enum(["knut", "olga"]).optional() }),
  async execute({ from, to, who }) {
    const [{ store }, { entries }, { brief }] = await Promise.all([import("../lib/store"), import("../lib/log"), import("../lib/stats")]);
    const list = (await entries(store(), from, to)).filter((e) => !who || e.who === who || e.who === "both").reverse();
    return { found: list.length, entries: list.slice(0, 300).map(brief) };
  },
});
