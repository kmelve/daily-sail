import { defineSchedule } from "eve/schedules";

// Vercel runs this itself, in a function with no address, so nobody else can start it. A preview's timer is off, and
// a preview keeps its phones in files of its own, so even a run by hand there can't reach a real phone.
export default defineSchedule({
  cron: "*/15 * * * *",
  async run() {
    const [{ store }, { ready }, { remind }, { appOrigin }] = await Promise.all([import("../lib/store"), import("../lib/crew"), import("../lib/reminders"), import("../lib/config")]);
    await ready(store());
    const n = await remind(store(), { origin: appOrigin() }), { sweep } = await import("../lib/crews"), over = await sweep(store());
    if (over) console.log("Crews nobody used for a year, deleted:", over);
    if (Object.values(n).some(Boolean)) console.log("Reminders", JSON.stringify(n));
  },
});
