import { z } from "zod";
import { NEWS } from "../../game/news.js";
import { out } from "../lib/events";
import { tool } from "../lib/tool";

const MOST = 10;
export default tool({
  name: "sailing_news",
  title: "What's new in Daily sail",
  description: "What's new in the game Daily sail, the newest first, in the words of its own “What's new” page. Without a date you get the latest entries. Give a date to get everything from that day on, back to the first version. The same for everybody, and nothing about the crew: for what the crew did, use sailing_log.",
  world: false,
  input: z.object({ since: z.string().regex(/^\d{4}-\d\d-\d\d$/).optional().describe("From this day on, YYYY-MM-DD") }),
  async run({ since }) {
    const all = out(), some = since ? all.filter((n) => n.on >= since) : all.slice(0, MOST);
    return { news: some.map((n) => ({ day: n.on, title: n.what, text: n.say })), older: all.length - some.length, firstVersion: NEWS.at(-1)!.on };
  },
});
