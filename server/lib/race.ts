// The live race. Two people in one crew sail today's course at the same time, and this is where their phones meet: one room for
// each crew. It says who's at the start, gives both the same start, passes on where each boat is, and compares the two times.
// Each phone sails its own boat, so a slow line can blur the other boat and never cost anyone the race.
import type { Me } from "./crews";
import { FIRST, isWho } from "./crews";
import type { Store } from "./store";
import { AGAIN, NEAR, ruling } from "../../game/live.js";

/** One end of a live line, as Cloudflare hands it over. What's attached to it stays while the server sleeps. */
export interface Line { send(text: string): void; close(code?: number, why?: string): void; serializeAttachment(v: unknown): void; deserializeAttachment(): unknown }
export interface Lines { acceptWebSocket(line: Line, tags?: string[]): void; getWebSockets(tag?: string): Line[] }
interface Seat { crew: string; who: string; since: number; ready: number; date: string; risk: boolean }
/** who: the two of them, the one on the left first. end: their times in ms. out: who left before the finish. */
export interface Race { id: string; n: number; date: string; risk: boolean; start: number; who: string[]; end: Record<string, number>; out: string[] }

export const COUNTDOWN = 10_000, LASTS = 30 * 60_000, FASTEST = 45_000, LATE = 120_000;
/** No phone needs more than this: a place four times a second, and a little beside it. A line that sends more is closed. */
const SOME = 60, WITHIN = 5000, LONGEST = 400;
/** Messages a day: for one crew, and for all but the first one together. 800,000 count as 40,000 of the free plan's 100,000 requests a day, and one race is about 1,200. */
export const RACES = { crew: 100_000, all: 800_000 };
export const raceFile = (crew: string) => `crews/${crew}/race`;
const none = (): { race: Race | null } => ({ race: null });
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
/** Everyone is home, or gave up, or it was half an hour ago. */
export const over = (r: Race, now = Date.now()) => now > r.start + LASTS || r.who.every((w) => w in r.end || r.out.includes(w));
/** Whether the race can be switched off with one setting, RACE=off. */
export const raceOn = (env: NodeJS.ProcessEnv = process.env) => env.RACE !== "off";

export function raceRoom(lines: Lines, store: () => Store, names: (crew: string) => Promise<Record<string, string>>) {
  const touched = new Map<string, { id: string; who: string; at: number; p: number[]; heard: number; ruled: number }>();
  const races = new Map<string, Race | null>(), counts = new WeakMap<Line, { n: number; until: number }>(), today = new Map<string, number>(); let day = "", others = 0;
  const seatOf = (l: Line) => l.deserializeAttachment() as Seat | null;
  const tell = (l: Line, what: unknown) => { try { l.send(typeof what === "string" ? what : JSON.stringify(what)); } catch { /* it's gone already */ } };
  const here = (crew: string, but?: Line) => lines.getWebSockets(crew).filter((l) => l !== but && seatOf(l));
  async function raceOf(crew: string) { if (!races.has(crew)) { const kept = (await store().read(raceFile(crew), none())).race; if (!races.has(crew)) races.set(crew, kept); } return races.get(crew) ?? null; }
  const keep = (crew: string, race: Race) => { races.set(crew, race); return store().change(raceFile(crew), none(), (d) => { d.race = race; }); };
  const seen = (r: Race | null, now = Date.now()) => r && now < r.start + LASTS ? r : null;
  async function state(crew: string, but?: Line) {
    const race = seen(await raceOf(crew)), all = here(crew, but).map((l) => seatOf(l)!);
    return { t: "room", now: Date.now(), names: await names(crew), here: all.map((s) => ({ who: s.who, ready: !!s.ready })), race };
  }
  async function everyone(crew: string, but?: Line) { const now = await state(crew, but); for (const l of here(crew, but)) tell(l, { ...now, now: Date.now() }); }

  /** Two are ready and nobody is out there: they start, ten seconds from now. Who had the left side last time has the right one now. */
  async function start(crew: string) {
    const now = Date.now(), was = await raceOf(crew), all = here(crew).map((l) => ({ l, s: seatOf(l)! }));
    const sailing = was && !over(was, now) && was.who.some((w) => !(w in was.end) && !was.out.includes(w) && all.some((a) => a.s.who === w));
    const two = all.filter((a) => a.s.ready).sort((a, b) => a.s.ready - b.s.ready).slice(0, 2); if (sailing || two.length < 2) return;
    const n = (was?.n ?? 0) + 1, who = two.map((a) => a.s.who).sort(), first = [...two].sort((a, b) => a.s.since - b.s.since)[0].s;
    for (const { l, s } of two) l.serializeAttachment({ ...s, ready: 0 });
    // The course is that of whoever came first, also when it's another day where the other one is.
    await keep(crew, { id: `${now.toString(36)}-${n}`, n, date: first.date, risk: two.every((a) => a.s.risk), start: now + COUNTDOWN, who: n % 2 ? who : who.reverse(), end: {}, out: [] });
  }
  /** Somebody's time. One that can't be is refused, and the first one stands. */
  async function finish(me: Me, id: unknown, ms: unknown, now = Date.now()) {
    const race = await raceOf(me.crew); if (!race || race.id !== id || !race.who.includes(me.who) || me.who in race.end) return;
    if (!num(ms) || ms < FASTEST || ms > now - race.start + LATE) return;
    await keep(me.crew, { ...race, end: { ...race.end, [me.who]: Math.round(ms) }, out: race.out.filter((w) => w !== me.who) });
  }
  async function leave(me: Me) {
    const race = await raceOf(me.crew); if (!race || over(race) || !race.who.includes(me.who) || me.who in race.end || race.out.includes(me.who)) return false;
    await keep(me.crew, { ...race, out: [...race.out, me.who] }); return true;
  }
  /** Too much for one phone, or for one day. */
  function tooMuch(l: Line, crew: string, now = Date.now()) {
    let c = counts.get(l); if (!c || c.until < now) counts.set(l, (c = { n: 0, until: now + WITHIN }));
    const d = new Date(now).toISOString().slice(0, 10); if (d !== day) { day = d; today.clear(); others = 0; }
    if (++c.n > SOME) return true; if (crew === FIRST) return false;   // the first crew never waits for strangers
    const n = (today.get(crew) ?? 0) + 1; today.set(crew, n); return n > RACES.crew || ++others > RACES.all;
  }

  return {
    /** A phone comes to the start. It has one line: a second phone of the same person takes over, and so does a new line after a lost one. */
    async enter(line: Line, me: Me) {
      for (const l of here(me.crew)) if (seatOf(l)!.who === me.who) { l.serializeAttachment(null); l.close(4001, "elsewhere"); }
      line.serializeAttachment({ ...me, since: Date.now(), ready: 0, date: "", risk: true } satisfies Seat); lines.acceptWebSocket(line, [me.crew]);
      await everyone(me.crew);
    },
    async hear(l: Line, text: unknown) {
      const me = seatOf(l); if (!me) return;
      if (tooMuch(l, me.crew) || typeof text !== "string" || text.length > LONGEST) { l.serializeAttachment(null); l.close(1008, "too much"); return everyone(me.crew); }
      let m: any; try { m = JSON.parse(text); } catch { return; }
      if (m?.t === "time") return tell(l, { t: "time", c: num(m.c) ? m.c : 0, s: Date.now() });
      if (m?.t === "at") {   // numbers only, and only to the other one in the race
        const race = await raceOf(me.crew); if (!race || race.id !== m.id || !race.who.includes(me.who) || !Array.isArray(m.p) || m.p.length > 16 || !m.p.every(num)) return;
        const on = JSON.stringify({ t: "at", id: race.id, who: me.who, p: m.p }); for (const o of here(me.crew, l)) if (race.who.includes(seatOf(o)!.who)) tell(o, on);
        return;
      }
      if (m?.t === "touch") {   // the two boats touched, says this phone. Only when the other one says so too does it count, and then the room says who sails a circle
        const race = await raceOf(me.crew), now = Date.now(); if (!race?.risk || race.id !== m.id || !race.who.includes(me.who) || race.out.length || Object.keys(race.end).length || !num(m.at) || Math.abs(now - race.start - m.at) > 5000 || !Array.isArray(m.p) || m.p.length !== 6 || !m.p.every(num)) return;
        const other = touched.get(me.crew), known = other?.id === race.id ? other : null; if (known && known.ruled > now - AGAIN) return;
        if (!known || known.who === me.who || known.ruled || Math.abs(known.at - m.at) > NEAR || now - known.heard > 3000) return void touched.set(me.crew, { id: race.id, who: me.who, at: m.at, p: m.p, heard: now, ruled: 0 });
        known.ruled = now; const owes = ruling(known.p, m.p) ? me.who : known.who;
        for (const l of here(me.crew)) if (race.who.includes(seatOf(l)!.who)) tell(l, { t: "touch", id: race.id, at: Math.round((known.at + m.at) / 2), owes });
        return;
      }
      if (m?.t === "ready") {
        const around = typeof m.date === "string" && /^\d{4}-\d\d-\d\d$/.test(m.date) && Math.abs(Date.parse(m.date + "T12:00:00Z") - Date.now()) < 1.6 * 864e5;
        if (m.on && !around) return;
        // A phone that lost its line can say so again just as its race starts. That isn't leaving: it hears about the race, and sails.
        const race = m.on ? await raceOf(me.crew) : null; if (race && !over(race) && Date.now() < race.start + 5000 && race.who.includes(me.who) && !(me.who in race.end) && !race.out.includes(me.who)) return tell(l, await state(me.crew));
        if (m.on) await leave(me);
        l.serializeAttachment({ ...me, ready: m.on ? me.ready || Date.now() : 0, date: m.on ? m.date : me.date, risk: m.risk === true });
        await start(me.crew); return everyone(me.crew);
      }
      if (m?.t === "end") { await finish(me, m.id, m.ms); await start(me.crew); return everyone(me.crew); }
      if (m?.t === "quit") { if (await leave(me)) { await start(me.crew); return everyone(me.crew); } }
    },
    async gone(l: Line) { const me = seatOf(l); if (!me) return; l.serializeAttachment(null); await everyone(me.crew, l); },
    /** The same without a live line: a phone that can't get one still hands in its time, and hears how it went. */
    async by(me: Me, body: any) { if (body?.id) { await finish(me, body.id, body.ms); await everyone(me.crew); } return state(me.crew); },
    /** Who's waiting at the start, for the first screen of the others. */
    waiting(me: Me) { return [...new Set(here(me.crew).map((l) => seatOf(l)!.who))].filter((w) => w !== me.who && isWho(w)); },
    /** Someone left the crew or signed out for good. */
    drop(me: Me) { for (const l of here(me.crew)) if (seatOf(l)!.who === me.who) { l.serializeAttachment(null); l.close(4001, "signed out"); } },
  };
}
export type Room = ReturnType<typeof raceRoom>;
let room: Room | null = null;
export const useRoom = (r: Room) => { room = r; };
export const theRoom = () => { if (!room) throw new Error("No race room here."); return room; };
