import { z } from "zod";
import { known, WORDS } from "../lib/known";
import { entries } from "../lib/log";
import { dayIn, stats } from "../lib/stats";
import { tool } from "../lib/tool";
import { whose } from "../lib/whose";

export default tool({
  name: "sailing_stats",
  title: "Sailing stats",
  description: "Your crew's sailing practice so far: points today, this week and in all, the goal each person picked for a day, badges, the week they share, the shared streak, days logged, races won on the same daily course, lessons finished, laps and best small-game scores for each person. " + WORDS,
  world: false,
  input: z.object({ timeZone: z.string().max(60).optional().describe("IANA time zone for what counts as today, such as Europe/Madrid. Give the one the person is in. UTC when left out.") }),
  async run({ timeZone }, me, { s }) {
    let today: string;
    try { today = dayIn(timeZone ?? "UTC"); } catch { throw new Error(`Unknown time zone: ${timeZone}`); }
    const { crew, names } = await whose(s, me); return stats((await entries(s, crew)).map(known), today, names);
  },
});
