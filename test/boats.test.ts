// Other boats: the made-up ones keep the rules, and the real ones say no more than they should.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as S from "../game/sim.js";
import * as T from "../game/traffic.js";
import * as C from "../game/conditions.js";
import { blocked } from "../game/geo.js";
import { ASKS, around, fromOpenWaters, nameOf } from "../server/lib/boats";

const me = { kind: "sloop", x: 0, z: 0, h: 45, v: 5 }, boat = (more: object) => ({ kind: "sloop", x: 60, z: 60, h: -45, v: 5, ...more });
test("who gives way follows the rules of the road", () => {
  // The wind comes from the top. Heading 45 the wind is on the port side, heading -45 on the starboard side.
  assert.equal(T.duty(me, boat({}))[0], "you", "port tack gives way"); assert.equal(T.duty({ ...me, h: -45 }, boat({ h: 45, x: -60 }))[0], "them", "starboard tack holds on");
  assert.equal(T.duty(me, boat({ kind: "motor", h: -90 }))[0], "them", "an engine gives way to sail"); assert.equal(T.duty(me, boat({ kind: "ship" }))[0], "you"); assert.equal(T.duty(me, boat({ kind: "ferry" }))[0], "you");
  assert.match(T.duty({ ...me, v: 7 }, boat({ kind: "motor", x: 40, z: 40, h: 45, v: 3 }))[1], /catching up, so you give way/); assert.match(T.duty(me, boat({ kind: "motor", x: 0, z: 0, h: -90, real: true }))[1], /real boat/);
});
test("made-up boats stay off land and out of each other's way, for thirty laps", () => {
  let land = 0, close = 0, bumps = 0, done = 0;
  for (let k = 0; k < 30; k++) {
    const date = `2027-05-${String(k % 28 + 1).padStart(2, "0")}${k > 27 ? "b" : ""}`, c: any = C.makeReal({ t: Date.UTC(2027, 4, 5, 20), kn: 7 + k % 8, gust: 9 + k % 8, from: [200, 250, 310, 20][k % 4] } as any, date); c.blocked = (x: number, z: number) => blocked(c.spot, x, z);
    const b: any = S.newBoat(c), helm = S.autopilot(); b.traffic = T.makeTraffic(c, date); b.others = b.traffic.others; const hit = new Set<string>();
    for (let i = 0; !b.done && b.t < 500; i++) {
      T.think(b, c, 1 / 30); S.step(b, c, helm(b, c, 1 / 30), 1 / 30); b.events.length = 0; if (i % 10) continue;
      b.others.forEach((o: any, p: number) => { if (blocked(c.spot, o.x, o.z)) land++; b.others.forEach((q: any, r: number) => { if (r > p && Math.hypot(o.x - q.x, o.z - q.z) < 9) hit.add(`${p}-${r}`); }); });
    }
    close += hit.size; bumps += b.traffic.mine + b.traffic.theirs; done += +b.done;
  }
  assert.equal(done, 30); assert.equal(land, 0); assert.ok(close <= 1, `${close} times two of them came within a boat's length`);
  assert.ok(bumps <= 6, `our own helmsman, who never looks, touched ${bumps}`);
});
test("the same day gives everyone the same boats", () => {
  const c = () => C.makeReal({ t: Date.UTC(2027, 4, 5, 20), kn: 10, gust: 12, from: 250 } as any, "2027-05-05"), pos = (t: any) => t.others.map((o: any) => [o.kind, o.x, o.z]);
  assert.deepEqual(pos(T.makeTraffic(c(), "2027-05-05")), pos(T.makeTraffic(c(), "2027-05-05"))); assert.notDeepEqual(pos(T.makeTraffic(c(), "2027-05-05")), pos(T.makeTraffic(c(), "2027-05-06")));
});

const NOW = Date.UTC(2026, 11, 29, 2), at = { lat: 37.9, lon: -122.4 };
const ship = (more: object = {}, where = [-122.41, 37.91]) => ({ type: "Feature", geometry: { type: "Point", coordinates: where }, properties: { mmsi: 366999999, name: "SOMEBODY'S BOAT", callsign: "WDX1234", imo: 9999999, destination: "HOME", type: 70, length: 180, sog: 10.3, cog: 121, heading: 120, position_at: new Date(NOW - 60_000).toISOString(), source: "aishub", ...more } });
const read = (...f: object[]) => fromOpenWaters({ features: f }, at, NOW);
test("a real boat is a name, a kind, a rounded place, a way and a speed, and never a number", () => {
  const { boats, from } = read(ship()); assert.deepEqual(from, ["aishub"]); assert.deepEqual(Object.keys(boats[0]).sort(), ["e", "h", "kind", "n", "name", "v", "word"]);
  assert.equal(boats[0].word, "Cargo ship"); assert.equal(Math.abs(boats[0].e % 50), 0); assert.equal(Math.abs(boats[0].n % 50), 0); assert.equal(Math.abs(boats[0].h % 5), 0); assert.equal(boats[0].name, "Somebody's Boat"); assert.doesNotMatch(JSON.stringify(boats), /366999999|WDX|HOME|9999999|2026/);
  assert.ok(!("name" in read(ship({ name: undefined })).boats[0]!), "one that sends no name is still there");
});
test("a name is a stranger's words: plain signs, short, tidy, and no numbers to call", () => {
  for (const [sent, shown] of [["EVER GIVEN", "Ever Given"], ["MSC ANNA", "MSC Anna"], ["QUEEN OF THE BAY II", "Queen of the Bay II"], ["O'BRIEN", "O'Brien"], ["M/V ST. MARY", "M/V St. Mary"], ["SL-7", "SL-7"], ["SØLVFISK", "Sølvfisk"], ["iPad Jones", "iPad Jones"], ["TUG  BOB@@@@@@", "Tug Bob"], ["<b>HI</b>", "b HI /b"], ["A".repeat(60), "A" + "a".repeat(19)],
    ["CALL 415-555-0100", undefined], ["366999999", undefined], ["12", undefined], ["", undefined], ["@@@", undefined], ["   ", undefined], [7, undefined], [null, undefined], ["\u202eTXT", "TXT"]] as const) assert.equal(nameOf(sent), shown, String(sent));
  assert.equal(nameOf("MS VIKING", true), "MS VIKING", "BarentsWatch lets nobody change what it sends"); assert.equal(read(ship({ source: "barentswatch" })).boats[0]!.name, "SOMEBODY'S BOAT");
});
test("every made-up boat has a name, no two the same, and it keeps it", () => {
  for (let k = 1; k < 29; k++) {
    const date = `2027-05-${String(k).padStart(2, "0")}`, c = C.makeReal({ t: Date.UTC(2027, 4, 5, 20), kn: 10, gust: 12, from: 250 } as any, date), names = () => T.makeTraffic(c, date).others.map((o: any) => o.name), got = names();
    assert.ok(got.length && got.every((x: string) => typeof x === "string" && x.length > 2 && x.length <= 20)); assert.equal(new Set(got).size, got.length); assert.deepEqual(names(), got);
  }
});
test("pilots, patrols, rescue and navy are there, with what to do near them", () => {
  for (const [type, length, word, kind, job] of [[35, 155, "Military ship", "warship", "navy"], [35, 25, "Military boat", "patrol", "navy"], [55, 14, "Patrol boat", "patrol", "patrol"], [55, 82, "Patrol ship", "cutter", "patrol"], [51, 16, "Rescue boat", "rescue", "rescue"], [50, 20, "Pilot boat", "pilot", "pilot"], [34, 30, "Work boat", "tug", undefined], [0, 12, "Boat", "motor", undefined], [90, 140, "Ship", "ship", undefined], [undefined, undefined, "Boat", "motor", undefined]] as const) {
    const b = read(ship({ type, length })).boats[0]!; assert.deepEqual([b.word, b.kind, b.job], [word, kind, job]); assert.equal(b.name, "Somebody's Boat");
    const [who, why] = T.duty(me, boat({ ...b, real: true })); assert.equal(who, "you"); assert.match(why, /real/); if (job) assert.ok(why.endsWith(T.NEAR[job])); else assert.match(why, /Keep clear of it/);
  }
  assert.equal(T.duty(me, boat({ kind: "motor", h: -90, job: "navy" }))[0], "them", "only a real one");
  const [who, why] = T.duty(me, boat({ kind: "patrol", work: true })); assert.equal(who, "you"); assert.match(why, /blue light/);
});
test("what shouldn't be shown stays out", () => {
  for (const [why, f] of Object.entries({ "says nothing at all": ship({ type: 0, name: undefined, length: undefined }), "says nothing, at anchor": ship({ type: 0, sog: 0 }), "unknown source": ship({ source: "someone-new" }), old: ship({ position_at: new Date(NOW - 20 * 60_000).toISOString() }), "from the future": ship({ position_at: new Date(NOW + 9 * 60_000).toISOString() }), far: ship({}, [-121.9, 37.9]), "small, at its dock": ship({ sog: 0, length: 12, type: 37 }), nonsense: { type: "Feature" } })) assert.equal(read(f).boats.length, 0, why);
  assert.equal(read(ship({ sog: 0 })).boats[0].v, 0, "a big one at anchor counts"); assert.equal(read(...Array.from({ length: 90 }, () => ship())).boats.length, 40);
  for (const odd of [null, {}, { features: "x" }, { features: [null, 3] }]) assert.deepEqual(fromOpenWaters(odd, at, NOW).boats, []);
});
test("we ask politely: once for everyone near, with the app's address, a rounded area and a limit", async () => {
  const asked: { url: string; agent: string }[] = [], get = (async (url: string, o: any) => { asked.push({ url, agent: o.headers["user-agent"] }); return new Response(JSON.stringify({ features: [ship()] })); }) as unknown as typeof fetch;
  const [a, b] = await Promise.all([around({ lat: 10.1, lon: 20.1 }, "https://example.test", { get, now: NOW }), around({ lat: 10.1, lon: 20.1 }, "https://example.test", { get, now: NOW })]);
  assert.equal(asked.length, 1); assert.equal(a, b); assert.match(asked[0].agent, /^daily-sail\/1\.0 \(https:\/\/example\.test\)$/); assert.match(asked[0].url, /bbox=9\.96,19\.96,10\.24,20\.24&/);
  let none = 0; for (let i = 0; i < ASKS + 5; i++) none += +((await around({ lat: 40 + i, lon: 5 }, "https://example.test", { get, now: NOW + 1000 })) === null); assert.ok(none >= 5, "over the limit it says no"); assert.ok(asked.length <= ASKS);
  await assert.rejects(around({ lat: 1, lon: 1 }, "https://example.test", { get: (async () => new Response("", { status: 503 })) as any, now: NOW + 120_000 })); assert.ok(await around({ lat: 1, lon: 1 }, "https://example.test", { get, now: NOW + 121_000 }), "a failure isn't remembered");
});
test("a tag says what a boat is and how fast, and a list says it in a few words", () => {
  assert.deepEqual(T.tagOf({ kind: "ferry", word: "Ferry", name: "Ana", v: 9.5, real: true }), ["Ana", "Real ferry, 10 knots"]); assert.deepEqual(T.tagOf({ kind: "sloop", name: "Blue Hour", v: 5 }), ["Blue Hour", "Sailboat, 5 knots"]); assert.ok(!T.tagged({ kind: "sloop", name: "Bo", live: true }));
  assert.deepEqual(T.tagOf({ kind: "tanker", word: "Tanker", v: 9.5, real: true }), ["Real tanker", "10 knots"]); assert.deepEqual(T.tagOf({ kind: "ferry", word: "Fast ferry", v: 1, real: true }), ["Real fast ferry", "1 knot"]); assert.deepEqual(T.tagOf({ kind: "ship", v: 0, real: true }), ["Real cargo ship", "not moving"]);
  const of = (...words: string[]) => T.kindsOf(words.map((word) => ({ word })));
  assert.equal(of("Tanker"), "a tanker"); assert.equal(of("Ferry", "Tanker", "Ferry"), "2 ferries and a tanker"); assert.equal(of("Ferry", "Ferry", "Tanker", "Tugboat"), "2 ferries, a tanker and a tugboat");
  assert.equal(T.kindsOf(["Tugboat", "Tugboat", "Ferry", "Tanker", "Sailboat", "Motorboat"].map((word) => ({ word })), 3), "2 tugboats, a ferry and 3 more");
});
test("a real ship floats, and its name shows only when the ship does", async () => {
  const { showing, spotFor, at, heightOf } = await import("../game/geo.js"), { FLEET } = await import("../game/fleet.js"), spot = spotFor("open", 214), rad = Math.PI / 180;
  const hull = (o: any): [number, number][] => { const { long, beam } = FLEET[o.kind as "ship"], s = Math.sin(o.h * rad), c = Math.cos(o.h * rad); return [-1, -0.5, 0, 0.5, 1].flatMap((a) => [-1, 1].map((b): [number, number] => [o.x + s * a * long / 2 + c * b * beam / 2, o.z + c * a * long / 2 - s * b * beam / 2])); };
  const berth = { kind: "ship", word: "Cargo ship", e: 1550, n: -550, h: 5, v: 0 }, [ship] = T.layIn([berth], { spot, from: 214 } as any, [0, 0]) as any[], [x, z] = spot.turn([1550, -550]) as [number, number];
  assert.ok(ship, "a ship at its berth stays"); assert.ok(hull(ship).every(([a, b]) => !blocked(spot, a, b)), "all of it is on the water"); assert.ok(Math.hypot(ship.x - x, ship.z - z) <= 120);
  assert.deepEqual(T.layIn([{ ...berth, ...{ e: 700, n: 300 } }], { spot, from: 214 } as any, [0, 0]), [], "in the middle of the land there's no room for one");
  const sea = { x: 0, z: 0 }, top = FLEET.ship.mast.at(-1)![1]; assert.ok(showing(spot, sea, ship, top) < 0, "behind Point Richmond"); const [ex, ez] = spot.turn(at([830, 612]) as any) as [number, number]; assert.ok(showing(spot, { x: ex, z: ez }, ship, top) > top * 0.5, "over the low land, from the channel");
  assert.equal(heightOf(spot, 0, 0), 0);
});
test("no land stands over the water", async () => {
  const { landMesh } = await import("../game/nalu/land.js"), { spotFor, clearance } = await import("../game/geo.js");
  for (const from of [214, 90]) { const spot = spotFor("open", from), v = landMesh(spot, false).verts, out: number[][] = []; for (let i = 0; i < v.length; i += 10) { const [e, n] = spot.back(v[i], v[i + 2]); if (v[i + 1] > 4 && Math.hypot(e, n) < 6500 && !blocked(spot, v[i], v[i + 2]) && clearance(spot, v[i], v[i + 2]) > 12) out.push([e, n, v[i + 1]]); } assert.deepEqual(out.slice(0, 3), []); }
});
