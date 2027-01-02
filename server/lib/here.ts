// The objects of this server, and what each can be asked. An object is a small program with a database that only it can open, and there is
// one of each name in the world (https://developers.cloudflare.com/durable-objects/). There are four kinds, and worker.ts makes them:
//
//   Crew      one for each crew: who is in it, its log, its race, its reminders and its connected apps
//   Desk      16 know which crew a typed code belongs to, and 16 how many crews an address started today
//   Outside   one for each service we ask for weather, boats and harbors, because each of those counts our calls
//   App       one: the keys everything is signed with. Each crew asks for them once
import type { Around } from "./boats";
import type { Keys } from "./config";
import type { Code } from "./crew";
import type { Me, Passkey } from "./crews";
import type { Harbor, Named } from "./harbors";
import type { Change } from "./log";
import type { Counters } from "./limit";
import type { Ears } from "./listen";
import type { claimsFor } from "./crew";
import type { Yes } from "./oauth";
import type { Away, Place, Sea } from "./places";
import type { Room } from "./race";
import type { Phone } from "./reminders";
import type { Store } from "./store";
import type { Dataset } from "./tally";
import type { Water } from "./tides";
import type { Forecast, UsWind } from "./wind";
import type { NordicWind } from "./yr";

type Spot = { lat: number; lon: number };
/** What somebody takes along from one crew to another. */
export interface Bag { log: Change[]; phones: Record<string, Phone> }
/** What a crew tells the door (door.ts), beside the requests it answers itself (aboard.ts). */
export interface CrewAsks {
  fetch(r: Request): Promise<Response>;
  /** Who is asking, and whether they're alone in the crew. */
  who(cookie: string, origin: string): Promise<{ me: Me; alone: boolean } | null>;
  /** What a code is for, without using it up. */
  look(code: string): Promise<{ is: Code; names: Record<string, string> } | null>;
  join(code: string, name: string | null): Promise<Me | "full" | null>;
  make(name: string, me: Me, key?: Passkey): Promise<Me | null>;
  useKey(body: unknown, origin: string): Promise<Me | null>;
  vouch(yes: Yes, cookie: string, origin: string): ReturnType<typeof claimsFor> | Promise<null>;
  pack(from: Me, to: Me): Promise<Bag>;
  /** False when the log had no room for all of it. */
  unpack(to: Me, bag: Bag): Promise<boolean>;
  leave(me: Me, whole: boolean): Promise<void>;
  /** The answer for somebody who just got in, with their sign-in. */
  welcome(me: Me, origin: string): Promise<{ card: object; cookie: string }>;
  carry(): Promise<Carried | null>;
}
/** How much came over from the one object that had it all before: counts, and nobody's name. */
export interface Carried { people: number; entries: number; phones: number }
export interface DeskAsks { put(hash: string, crew: string, exp: number): Promise<void>; crewOf(hash: string): Promise<string | null>; mayMake(address: string): Promise<boolean>; countMade(address: string): Promise<boolean> }
export interface OutsideAsks {
  /** The US Weather Service's forecast, or null where it has none. */
  us(at: Spot): Promise<UsWind | null>;
  /** MET Norway's forecast for a place in the Nordic countries, or null where it has none. */
  nordic(at: Spot): Promise<NordicWind | null>;
  /** Tide and current from NOAA's nearest stations. */
  water(at: Spot): Promise<Water | null>;
  wind(use: "game" | "claude" | "open"): Promise<Forecast>; away(at: Spot): Promise<Away | null>; sea(at: Spot): Promise<Sea | null>; day(at: Spot, day: string): Promise<Away | null>; find(name: string): Promise<Place[] | null>;
  boats(at: Spot): Promise<Around | null>; harbors(at: Spot): Promise<Named[] | null>; harbor(at: Spot): Promise<Harbor | null>;
}
export interface AppAsks { keys(): Promise<Keys>; hand(crew: string): Promise<Luggage | null>; drop(crew: string): Promise<void>; tick(): Promise<void> }
/** Everything the App object has of a crew. */
export interface Luggage { files: Record<string, unknown>; count: Carried }

interface Objects<T> { getByName(name: string, how?: { locationHint: string }): T }
export interface Env extends Counters { APP: Objects<AppAsks>; CREW: Objects<CrewAsks>; DESK: Objects<DeskAsks>; OUTSIDE: Objects<OutsideAsks>; ASSETS: { fetch(r: Request): Promise<Response> }; /** Where the counts go. A preview has none. */ TALLY?: Dataset }

const DESKS = 16, first = (hash: string) => hash[0];
/** The place of this one is picked once, when it's first used: the west coast of North America. A crew's is near whoever starts it. */
export const app = (env: Env) => env.APP.getByName("app", { locationHint: "wnam" });
/** The desk for a code, by the first of the 16 letters a hash is written in, and the one that counts for an address. */
export const codeDesk = (env: Env, hash: string) => env.DESK.getByName(`codes-${first(hash)}`);
export const startDesk = (env: Env, address: string) => { let n = 0; for (const c of address) n = (n * 31 + c.charCodeAt(0)) >>> 0; return env.DESK.getByName(`starts-${n % DESKS}`); };

/** What every part of a crew's object works with. */
export interface Here {
  id: string; env: Env; s: Store; room: Room; ears: Ears;
  /** 0 when this person may call once more, or the seconds to wait. */
  allow: (what: "join" | "code" | "claude" | "mcp" | "hook" | "save" | "read" | "remind" | "look" | "race", who: string) => number;
  /** Asks the object's alarm to go at this time, or earlier. */
  wake: (at: number) => void;
}
