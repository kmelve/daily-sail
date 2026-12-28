import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  title: "Wind off Richmond",
  description: "The next 12 hours of wind off Richmond, California, in knots, with gusts, direction and any weather alerts, from the National Weather Service. For practice, not for navigation.",
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  inputSchema: z.object({}),
  async execute() {
    const [{ store }, { wind }] = await Promise.all([import("../lib/store"), import("../lib/wind")]);
    // Always the National Weather Service here: AccuWeather's terms don't allow its data to inform an AI.
    const f = await wind(store(), "claude");
    return {
      source: "National Weather Service, weather.gov", readAt: new Date(f.at).toISOString(),
      hours: f.hours.map((h) => ({ time: new Date(h.t).toLocaleString("en-US", { timeZone: "America/Los_Angeles", weekday: "short", hour: "numeric" }), knots: h.kn, gusts: h.gust, fromDegrees: h.from, visibilityMiles: h.miles, dark: h.dark })),
      alerts: f.alerts.map((a) => ({ name: a.name, until: new Date(a.end).toISOString() })),
    };
  },
});
