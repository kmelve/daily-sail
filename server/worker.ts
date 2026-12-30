// The door on Cloudflare. The game's files are sent from there without any of this running. Everything else, the log, the
// sign-ins, the wind and Claude's tools, goes to one object, "App". It has a small database that only it can open, and
// there is one of it in the world, so two phones never write at the same moment and calls are counted in one place.
import { DurableObject } from "cloudflare:workers";
import { objectFiles } from "./lib/object";
import { store, storeOn, useStore } from "./lib/store";
import { crewOf, namesIn } from "./lib/crews";
import { raceRoom, useRoom, type Line, type Lines, type Room } from "./lib/race";
import { mcp } from "./mcp";
import { routes } from "./routes";
import { tick } from "./timer";

interface Env { APP: { getByName(name: string, how?: { locationHint: string }): App }; ASSETS: { fetch(r: Request): Promise<Response> } }
export class App extends DurableObject<Env> {
  private room: Room;
  constructor(ctx: ConstructorParameters<typeof DurableObject>[0], env: Env) {
    super(ctx, env); useStore(storeOn(objectFiles(ctx.storage.sql)));
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));   // so a line that only waits never wakes the server
    useRoom(this.room = raceRoom(ctx as unknown as Lines, store, async (crew) => { const c = await crewOf(store(), crew); return c ? namesIn(c) : {}; }));
  }
  private seen: unknown[] = [];
  async fetch(r: Request) {
    const u = new URL(r.url), kind = u.searchParams.get("kind");
    if (process.env.PREVIEW === "yes" && kind) {   // TRYOUT, goes before the merge
      if (kind === "seen") return Response.json(this.seen);
      this.seen.push([kind, r.method, r.url, Object.fromEntries([...r.headers].filter(([k]) => k !== "cookie" && !k.startsWith("cf-") && !k.startsWith("x-")))]);
      if (kind === "plain" || kind === "hib") { const { 0: a, 1: b } = new WebSocketPair(); if (kind === "plain") (b as any).accept(); else this.ctx.acceptWebSocket(b as any); (b as any).send("hello from " + kind); return new Response(null, { status: 101, webSocket: a } as ResponseInit); }
      try { const x = await routes.find((x) => x.method === r.method && x.path === u.pathname)!.run(r); this.seen.push([kind, "answer", x.status, [...x.headers], !!(x as any).webSocket]); return x; } catch (e) { this.seen.push([kind, "threw", String(e)]); throw e; }
    }
    const path = new URL(r.url).pathname, one = routes.find((x) => x.method === r.method && x.path === path);
    return one ? one.run(r) : ((await mcp(r)) ?? new Response("Not found", { status: 404 }));
  }
  tick() { return tick(); }
  // The live lines of a race (lib/race.ts). They stay open while the server sleeps.
  async webSocketMessage(line: Line, text: unknown) { try { await this.room.hear(line, text); } catch (e) { console.error(e); } }
  async webSocketClose(line: Line) { try { await this.room.gone(line); } catch (e) { console.error(e); } }
  async webSocketError(line: Line) { try { await this.room.gone(line); } catch (e) { console.error(e); } }
}
/** Its place is picked once, when it's first used: the west coast of North America. */
const app = (env: Env) => env.APP.getByName("app", { locationHint: "wnam" });
const SERVER = /^\/(api|oauth|mcp|\.well-known)(\/|$)/;

export default {
  async fetch(r: Request, env: Env) {
    if ((env as any).PREVIEW === "yes" && r.url.endsWith("kind=door")) { const { 0: a, 1: b } = new WebSocketPair(); (b as any).accept(); (b as any).send("hello from the door"); return new Response(null, { status: 101, webSocket: a } as ResponseInit); }   // TRYOUT
    return SERVER.test(new URL(r.url).pathname) ? app(env).fetch(r) : env.ASSETS.fetch(r); },
  /** Every 15 minutes, by Cloudflare's own timer. No address leads here, and a preview has no timer. */
  async scheduled(_: unknown, env: Env) { await app(env).tick(); },
};
