import { appOrigin } from "./lib/config";
import { ready } from "./lib/crew";
import { sweep } from "./lib/crews";
import { remind } from "./lib/reminders";
import { store } from "./lib/store";

/** What happens every 15 minutes: the reminders that are due, and once a day a look for crews nobody has used for a year. */
export async function tick() {
  const s = store(); await ready(s);
  const n = await remind(s, { origin: appOrigin() }), over = await sweep(s);
  if (over) console.log("Crews nobody used for a year, deleted:", over);
  if (Object.values(n).some(Boolean)) console.log("Reminders", JSON.stringify(n));
}
