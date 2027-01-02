// What Cloudflare starts. The game's files are sent without any of this running. Everything else comes to the door (door.ts), which hands it
// on to one of four kinds of objects. Each object is a small program with a database that only it can open, and there is one of each name
// in the world. lib/here.ts says which there are, and what each can be asked.
import { DurableObject } from "cloudflare:workers";
import { aboard, type Ctx } from "./aboard";
import { door } from "./door";
import { json } from "./answers";
import { around } from "./lib/boats";
import { bringOver, handOver, keysOf, letGo } from "./lib/before";
import { appOrigin, haveKeys, useKeys } from "./lib/config";
import { pastDay } from "./lib/days";
import { desk } from "./lib/desk";
import { harborAt, harborsNear } from "./lib/harbors";
import { app, type AppAsks, type CrewAsks, type DeskAsks, type Env, type OutsideAsks } from "./lib/here";
import { objectFiles } from "./lib/object";
import { part } from "./lib/part";
import { away, find, seaAt } from "./lib/places";
import type { Line } from "./lib/race";
import { storeOn, type Store } from "./lib/store";
import { waterNear } from "./lib/tides";
import { usWind, wind } from "./lib/wind";
import { nordicWind } from "./lib/yr";

type Context = ConstructorParameters<typeof DurableObject>[0];

/** One crew. */
export class Crew extends DurableObject<Env> implements CrewAsks {
  private is: ReturnType<typeof aboard>;
  constructor(ctx: Context, env: Env) {
    super(ctx, env); this.is = aboard(ctx as unknown as Ctx, env, ctx.id.name!);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));   // so a line that only waits never wakes the object
  }
  async fetch(r: Request) { try { return await this.is.fetch(r); } catch (e) { console.error(e); return json({ error: "unavailable" }, 503); } }
  who(...a: Parameters<CrewAsks["who"]>) { return this.is.who(...a); }
  look(...a: Parameters<CrewAsks["look"]>) { return this.is.look(...a); }
  join(...a: Parameters<CrewAsks["join"]>) { return this.is.join(...a); }
  make(...a: Parameters<CrewAsks["make"]>) { return this.is.make(...a); }
  useKey(...a: Parameters<CrewAsks["useKey"]>) { return this.is.useKey(...a); }
  vouch(...a: Parameters<CrewAsks["vouch"]>) { return this.is.vouch(...a); }
  pack(...a: Parameters<CrewAsks["pack"]>) { return this.is.pack(...a); }
  unpack(...a: Parameters<CrewAsks["unpack"]>) { return this.is.unpack(...a); }
  leave(...a: Parameters<CrewAsks["leave"]>) { return this.is.leave(...a); }
  welcome(...a: Parameters<CrewAsks["welcome"]>) { return this.is.welcome(...a); }
  carry() { return this.is.carry(); }
  alarm() { return this.is.alarm(); }
  webSocketMessage(line: Line, text: unknown) { return this.is.message(line, text); }
  webSocketClose(line: Line) { return this.is.closed(line); }
  webSocketError(line: Line) { return this.is.closed(line); }
}

/** Where codes lead, and how many crews were started. */
export class Desk extends DurableObject<Env> implements DeskAsks {
  private is: DeskAsks;
  constructor(ctx: Context, env: Env) { super(ctx, env); this.is = desk(ctx.storage.sql, storeOn(objectFiles(ctx.storage.sql))); }
  put(hash: string, crew: string, exp: number) { return this.is.put(hash, crew, exp); }
  crewOf(hash: string) { return this.is.crewOf(hash); }
  async mayMake(address: string) { await this.keys(); return this.is.mayMake(address); }
  async countMade(address: string) { await this.keys(); return this.is.countMade(address); }
  private async keys() { if (!haveKeys()) useKeys(await app(this.env).keys()); }
}

/** One service that we ask for something. Everyone shares its answers, and it stays below what the service allows. */
export class Outside extends DurableObject<Env> implements OutsideAsks {
  private s: Store;
  constructor(ctx: Context, env: Env) { super(ctx, env); this.s = storeOn(objectFiles(ctx.storage.sql)); }
  wind(use: Parameters<OutsideAsks["wind"]>[0]) { return wind(this.s, use); }
  us(at: Parameters<OutsideAsks["us"]>[0]) { return usWind(this.s, at); }
  nordic(at: Parameters<OutsideAsks["nordic"]>[0]) { return nordicWind(this.s, at); }
  water(at: Parameters<OutsideAsks["water"]>[0]) { return waterNear(this.s, at); }
  away(at: Parameters<OutsideAsks["away"]>[0]) { return away(this.s, at); }
  sea(at: Parameters<OutsideAsks["sea"]>[0]) { return seaAt(this.s, at); }
  day(at: Parameters<OutsideAsks["day"]>[0], day: string) { return pastDay(this.s, at, day); }
  find(name: string) { return find(name); }
  boats(at: Parameters<OutsideAsks["boats"]>[0]) { return around(at, appOrigin()); }
  harbors(at: Parameters<OutsideAsks["harbors"]>[0]) { return harborsNear(at, appOrigin()); }
  harbor(at: Parameters<OutsideAsks["harbor"]>[0]) { return harborAt(at, appOrigin()); }
}

/** The keys, and the files of crews that haven't got theirs yet (lib/before.ts): each comes for them once. */
export class App extends DurableObject<Env> implements AppAsks {
  private s: Store;
  constructor(ctx: Context, env: Env) { super(ctx, env); this.s = storeOn(objectFiles(ctx.storage.sql)); }
  keys() { return keysOf(this.s); }
  hand(crew: string) { return handOver(this.s, crew); }
  drop(crew: string) { return letGo(this.s, crew); }
  tick() { return bringOver(this.s, (id) => this.env.CREW.getByName(id).carry()); }
  /** A phone that's led here by mistake is asked to try again. */
  async fetch() { return json({ error: "unavailable" }, 503); }
  async alarm() {}
}

export default {
  async fetch(r: Request, env: Env) {
    return (await door(r, env)) ?? (new URL(r.url).pathname.endsWith(".mp4") && r.method === "GET" ? part(await env.ASSETS.fetch(r), r.headers.get("range")) : env.ASSETS.fetch(r));
  },
  /** Every 15 minutes, by Cloudflare's own timer, until every crew has come over. No address leads here, and a preview has no timer. */
  async scheduled(_: unknown, env: Env) { await app(env).tick(); },
};
