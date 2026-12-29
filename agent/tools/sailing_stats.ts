import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  title: "Sailing stats",
  description: "Knut and Olga's sailing practice so far: points today, this week and in all, the goal each of them picked for a day, rank and badges, the week they share and the friendly weekly match, the shared streak, days logged, races won on the same daily course, lessons finished, laps and best small-game scores for each of them.",
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  inputSchema: z.object({ timeZone: z.string().max(60).optional().describe("IANA time zone for what counts as today, such as Europe/Madrid. Pacific time when left out.") }),
  async execute({ timeZone }) {
    const [{ store }, { entries }, { stats, dayIn }] = await Promise.all([import("../lib/store"), import("../lib/log"), import("../lib/stats")]);
    let today: string;
    try { today = dayIn(timeZone ?? "America/Los_Angeles"); } catch { throw new Error(`Unknown time zone: ${timeZone}`); }
    return stats(await entries(store()), today);
  },
});
