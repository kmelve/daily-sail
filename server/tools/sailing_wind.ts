import { z } from "zod";
import { outside, weatherFor } from "../lib/ask";
import { tool } from "../lib/tool";

const HOME = "Richmond, California, USA", FROM = { NWS: "National Weather Service, weather.gov", Yr: "Yr, from MET Norway, yr.no", "Open-Meteo": "Open-Meteo, open-meteo.com" };
export default tool({
  name: "sailing_wind",
  title: "Wind for sailing",
  description: "The next 12 hours of wind for a town by the sea, in knots, with gusts and direction. In the US it comes from the National Weather Service, with any weather alerts for the town and the water beside it, in the Nordic countries from Yr, and elsewhere from Open-Meteo. Those two come without alerts. Without a place it's Richmond, California, where the game's lessons and daily course are. Alerts are null when nobody could look for them: that isn't the same as none. For practice, not for navigation.",
  world: true,
  input: z.object({ place: z.string().min(2).max(60).optional().describe("A town by the sea, such as Newport or Bergen") }),
  async run({ place }, _me, { env }) {
    const told = (zone: string, hours: { t: number; kn: number; gust: number; from: number; miles: number | null; dark: boolean }[]) => hours.map((h) => ({ time: new Date(h.t).toLocaleString("en-US", { timeZone: zone, weekday: "short", hour: "numeric" }), knots: h.kn, gusts: h.gust, fromDegrees: h.from, visibilityMiles: h.miles, dark: h.dark }));
    const warned = (list: { name: string; end: number }[] | null) => list && list.map((a) => ({ name: a.name, until: new Date(a.end).toISOString() }));
    // Never AccuWeather here: its terms don't allow its data to inform an AI.
    if (place) {
      const at = (await outside(env).find(place))?.[0]; if (!at) throw new Error("No town by that name.");
      const round = (v: number) => Math.round(v * 10) / 10, f = await weatherFor(env, { lat: round(at.lat), lon: round(at.lon) });
      if (!f) throw new Error("Too many new places were asked for this hour. Try again later.");
      return { place: [at.name, at.where].filter(Boolean).join(", "), source: FROM[f.source], readAt: new Date(f.at).toISOString(), timeZone: f.zone, hours: told(f.zone, f.hours), alerts: warned(f.alerts) };
    }
    const f = await outside(env).wind("claude"), zone = "America/Los_Angeles";
    return { place: HOME, source: FROM.NWS, readAt: new Date(f.at).toISOString(), timeZone: zone, hours: told(zone, f.hours), alerts: warned(f.alerts) };
  },
});
