// The door on Cloudflare. The game's files are sent from there without any of this running. Everything else, the log, the
// sign-ins, the wind and Claude's tools, goes to one object, "App". It has a small database that only it can open, and
// there is one of it in the world, so two phones never write at the same moment and calls are counted in one place.
import { DurableObject } from "cloudflare:workers";
import { opened } from "./lib/preview";
import { objectFiles } from "./lib/object";
import { storeOn, useStore } from "./lib/store";
import { mcp } from "./mcp";
import { routes } from "./routes";
import { tick } from "./timer";

interface Env { APP: { getByName(name: string, how?: { locationHint: string }): App }; ASSETS: { fetch(r: Request): Promise<Response> } }
export class App extends DurableObject<Env> {
  constructor(ctx: ConstructorParameters<typeof DurableObject>[0], env: Env) { super(ctx, env); useStore(storeOn(objectFiles(ctx.storage.sql))); }
  async fetch(r: Request) {
    const path = new URL(r.url).pathname, one = routes.find((x) => x.method === r.method && x.path === path);
    return one ? one.run(r) : ((await mcp(r)) ?? new Response("Not found", { status: 404 }));
  }
  tick() { return tick(); }
}
/** Its place is picked once, when it's first used: the west coast of North America. */
const app = (env: Env) => env.APP.getByName("app", { locationHint: "wnam" });
const SERVER = /^\/(api|oauth|mcp|\.well-known)(\/|$)/;

export default {
  async fetch(r: Request, env: Env) {
    const no = await opened(r); if (no) return no;                         // a preview is locked, the app itself isn't
    return SERVER.test(new URL(r.url).pathname) ? app(env).fetch(r) : env.ASSETS.fetch(r);
  },
  /** Every 15 minutes, by Cloudflare's own timer. No address leads here, and a preview has no timer. */
  async scheduled(_: unknown, env: Env) { await app(env).tick(); },
};
