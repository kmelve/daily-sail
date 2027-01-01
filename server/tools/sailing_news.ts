import { z } from "zod";
import { NEWS } from "../../game/news.js";
import { out } from "../lib/events";
import { tool } from "../lib/tool";

const MOST = 10;
export default tool({
  name: "sailing_news",
  title: "What's new in Daily sail",
  description: "What's new in the game Daily sail, the newest first, in the words of its own “What's new” page. Without a date you get the latest entries. Give `since` to get everything from that day on, back to the first version. To notice something new without events, keep `latest` from an answer and give it as `after` the next time: you get only what came since, and nothing when there's nothing. Once a day is often enough. The same for everybody, and nothing about the crew: for what the crew did, use sailing_log.",
  world: false,
  input: z.object({ since: z.string().regex(/^\d{4}-\d\d-\d\d$/).optional().describe("From this day on, YYYY-MM-DD"), after: z.string().max(40).optional().describe("The `latest` of an earlier answer: only what came after that") }),
  async run({ since, after }) {
    const all = out(), had = after ? all.findIndex((n) => n.id === after) : -1; if (after && had < 0) throw new Error(`No entry is called that. The latest is ${all[0].id}.`);
    const from = since ? all.filter((n) => n.on >= since) : all, some = after ? from.filter((n) => all.indexOf(n) < had) : since ? from : from.slice(0, MOST);
    return { latest: all[0].id, news: some.map((n) => ({ id: n.id, day: n.on, title: n.what, text: n.say })), older: all.length - some.length, firstVersion: NEWS.at(-1)!.on };
  },
});
