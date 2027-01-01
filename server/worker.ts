// The door on Cloudflare. The game's files are sent from there without any of this running. Everything else, the log, the
// sign-ins, the wind and Claude's tools, goes to one object, "App". It has a small database that only it can open, and
// there is one of it in the world, so two phones never write at the same moment and calls are counted in one place.
import { DurableObject } from "cloudflare:workers";
import { EVENTS_LINE, hold } from "./lib/door";
import { deliver, isEvents, lookForNews, useListeners } from "./lib/listen";
import { ready } from "./lib/crew";
import { objectFiles } from "./lib/object";
import { store, storeOn, useStore } from "./lib/store";
import { crewOf, namesIn } from "./lib/crews";
import { raceRoom, useRoom, type Line, type Lines, type Room } from "./lib/race";
import { part } from "./lib/part";
import { line as eventsLine, mcp } from "./mcp";
import { routes } from "./routes";
import { tick } from "./timer";

interface Env { APP: { getByName(name: string, how?: { locationHint: string }): App }; ASSETS: { fetch(r: Request): Promise<Response> } }
export class App extends DurableObject<Env> {
  private room: Room;
  constructor(ctx: ConstructorParameters<typeof DurableObject>[0], env: Env) {
    super(ctx, env); useStore(storeOn(objectFiles(ctx.storage.sql)));
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));   // so a line that only waits never wakes the server
    // One alarm, always for the earliest that's due (lib/listen.ts).
    useListeners((at) => { void ctx.storage.getAlarm().then((is) => { if (is === null || is > at) return ctx.storage.setAlarm(at); }); }, ctx as unknown as Lines);
    useRoom(this.room = raceRoom(ctx as unknown as Lines, store, async (crew) => { const c = await crewOf(store(), crew); return c ? namesIn(c) : {}; }));
  }
  async fetch(r: Request) {
    try { await ready(store()); await lookForNews(); } catch (e) { console.error(e); }
    const path = new URL(r.url).pathname, one = path === EVENTS_LINE ? { run: eventsLine } : routes.find((x) => x.method === r.method && x.path === path);
    return one ? one.run(r) : ((await mcp(r)) ?? new Response("Not found", { status: 404 }));
  }
  tick() { return tick(); }
  async alarm() { await ready(store()); await deliver(); }
  // The live lines of a race (lib/race.ts), and those of apps that listen (lib/listen.ts), which never have anything to say. They stay open while the server sleeps.
  async webSocketMessage(line: Line, text: unknown) { if (isEvents(line)) return; try { await this.room.hear(line, text); } catch (e) { console.error(e); } }
  async webSocketClose(line: Line) { if (isEvents(line)) return; try { await this.room.gone(line); } catch (e) { console.error(e); } }
  async webSocketError(line: Line) { if (isEvents(line)) return; try { await this.room.gone(line); } catch (e) { console.error(e); } }
}
/** Still empty. The next version gives each crew an object of its own. Cloudflare can't roll back past the version that adds a kind of object, so this
 *  one goes in first, by itself, and is the one to go back to. */
export class Crew extends DurableObject<Env> {}
export class Desk extends DurableObject<Env> {}
export class Outside extends DurableObject<Env> {}
/** Its place is picked once, when it's first used: the west coast of North America. */
const app = (env: Env) => env.APP.getByName("app", { locationHint: "wnam" });
const SERVER = /^\/(api|oauth|mcp|\.well-known)(\/|$)/;

export default {
  async fetch(r: Request, env: Env) {
    const { pathname } = new URL(r.url); if (pathname === "/mcp" && r.method === "POST" && r.headers.get("mcp-method") === "events/stream") return hold(r, (to) => app(env).fetch(to));
    if (SERVER.test(pathname)) return app(env).fetch(r);
    return pathname.endsWith(".mp4") && r.method === "GET" ? part(await env.ASSETS.fetch(r), r.headers.get("range")) : env.ASSETS.fetch(r);
  },
  /** Every 15 minutes, by Cloudflare's own timer. No address leads here, and a preview has no timer. */
  async scheduled(_: unknown, env: Env) { await app(env).tick(); },
};
