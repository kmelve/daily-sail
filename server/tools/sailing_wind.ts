import { z } from "zod";
import { outside, weatherFor } from "../lib/ask";
import type { Place } from "../lib/places";
import { tool } from "../lib/tool";
import { AHEAD, type Hour } from "../lib/wind";

const HOME = "Richmond, California, USA", FROM = { NWS: "National Weather Service, weather.gov", Yr: "Yr, from MET Norway, yr.no", "Open-Meteo": "Open-Meteo, open-meteo.com" }, HOUR = 3_600_000;
const full = (p: Place) => [p.name, p.where].filter(Boolean).join(", "), same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
/** The other towns that go by the name of the one we took, each in full. */
export const others = (list: Place[]) => [...new Set(list.slice(1).filter((p) => same(p.name, list[0]!.name)).map(full))].filter((n) => n !== full(list[0]!));
const clock = (t: number, zone: string) => new Date(t).toLocaleString("en-US", { timeZone: zone, weekday: "short", month: "short", day: "numeric", hour: "numeric" });
/** The hours from this one on, by the clock of the place. */
export const ahead = (list: Hour[], zone: string, most: number, now: number) => list.filter((h) => h.t > now - HOUR).slice(0, most).map((h) => ({ time: clock(h.t, zone), knots: h.kn, gusts: h.gust, fromDegrees: h.from, visibilityMiles: h.miles, dark: h.dark }));

export default tool({
  name: "sailing_wind",
  title: "Wind for sailing",
  description: `Wind for a town by the sea, hour by hour from now: knots, gusts and direction, for the next 24 hours, or up to ${AHEAD} with \`hours\`. Every time is on the clock of the place, and \`now\` is the time there. When somebody asks about this afternoon and it's over there, say so, and offer tomorrow's. Many towns share a name. \`place\` in the answer says which one this is, and \`otherPlaces\` names the others. Check that it's the one they mean. If not, or if you can't tell, ask them, or call again with the region, such as Newport, Rhode Island. In the US the wind comes from the National Weather Service, with any weather alerts for the town and the water beside it, in Norway, Sweden, Denmark, Finland and Iceland from Yr, and elsewhere from Open-Meteo. Those two have no alerts. Without a place it's Richmond, California, where the game's lessons and daily course are. Alerts are null when nobody could look for them: that isn't the same as none. For practice, not for navigation.`,
  world: true,
  input: z.object({
    place: z.string().min(2).max(60).optional().describe("A town by the sea, with its region if you know it, such as Newport, Rhode Island, or Bergen"),
    hours: z.number().int().min(1).max(AHEAD).optional().describe(`How many hours from now, ${AHEAD} at most. 24 if you leave it out`),
  }),
  async run({ place, hours = 24 }, _me, { env }) {
    const now = Date.now(), warned = (list: { name: string; end: number }[] | null) => list && list.map((a) => ({ name: a.name, until: new Date(a.end).toISOString() }));
    // Never AccuWeather here: its terms don't allow its data to inform an AI.
    if (place) {
      const list = (await outside(env).find(place)) ?? [], at = list[0]; if (!at) throw new Error("No town by that name. Try the town alone, or with its country.");
      const round = (v: number) => Math.round(v * 10) / 10, f = await weatherFor(env, { lat: round(at.lat), lon: round(at.lon) });
      if (!f) throw new Error("Too many new places were asked for this hour. Try again later.");
      return { place: full(at), otherPlaces: others(list), timeZone: f.zone, now: clock(now, f.zone), source: FROM[f.source], readAt: new Date(f.at).toISOString(), hours: ahead(f.hours, f.zone, hours, now), alerts: warned(f.alerts) };
    }
    const f = await outside(env).wind("claude"), zone = "America/Los_Angeles";
    return { place: HOME, timeZone: zone, now: clock(now, zone), source: FROM.NWS, readAt: new Date(f.at).toISOString(), hours: ahead(f.hours, zone, hours, now), alerts: warned(f.alerts) };
  },
});
