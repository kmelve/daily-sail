import { defineTool } from "eve/tools";
import { z } from "zod";

const HOME = "Richmond, California, USA";
export default defineTool({
  title: "Wind for sailing",
  description: "The next 12 hours of wind for a town by the sea, in knots, with gusts and direction. Without a place it's Richmond, California, where the game's lessons and daily course are, with any weather alerts. For practice, not for navigation.",
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  inputSchema: z.object({ place: z.string().min(2).max(60).optional().describe("A town by the sea, such as Cowes or Bergen") }),
  async execute({ place }) {
    const [{ store }, { wind }, { away, find }] = await Promise.all([import("../lib/store"), import("../lib/wind"), import("../lib/places")]);
    const told = (zone: string, hours: { t: number; kn: number; gust: number; from: number; miles: number | null; dark: boolean }[]) => hours.map((h) => ({ time: new Date(h.t).toLocaleString("en-US", { timeZone: zone, weekday: "short", hour: "numeric" }), knots: h.kn, gusts: h.gust, fromDegrees: h.from, visibilityMiles: h.miles, dark: h.dark }));
    // Never AccuWeather here: its terms don't allow its data to inform an AI.
    if (place) {
      const at = (await find(place))?.[0]; if (!at) throw new Error("No town by that name.");
      const round = (v: number) => Math.round(v * 10) / 10, f = await away(store(), { lat: round(at.lat), lon: round(at.lon) });
      if (!f) throw new Error("Too many new places were asked for this hour. Try again later.");
      return { place: [at.name, at.where].filter(Boolean).join(", "), source: "Open-Meteo, open-meteo.com", readAt: new Date(f.at).toISOString(), timeZone: f.zone, hours: told(f.zone, f.hours), alerts: [] };
    }
    const f = await wind(store(), "claude"), zone = "America/Los_Angeles";
    return { place: HOME, source: "National Weather Service, weather.gov", readAt: new Date(f.at).toISOString(), timeZone: zone, hours: told(zone, f.hours), alerts: f.alerts.map((a) => ({ name: a.name, until: new Date(a.end).toISOString() })) };
  },
});
