import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { before, test } from "node:test";
import { hashCode } from "../server/lib/config";
import { claimsFor, mark, newCode, open, personOf, phoneCookie, phonePerson, sign, useCode } from "../server/lib/crew";
import { spendOnce, type Store } from "../server/lib/store";
import { fresh } from "./kept";
import { entries, refuse, since, write } from "../server/lib/log";
import { allowedRedirect, authorize, vouch, type Vouch, reader, register, token } from "../server/lib/oauth";
import { linksOf, unlink } from "../server/lib/links";
import { stats, streak } from "../server/lib/stats";
import { fromNws, isDark, span, wind } from "../server/lib/wind";

const O = "https://sail.example", BACK = "https://claude.ai/api/mcp/auth_callback";
let db: Store;
before(async () => {
  Object.assign(process.env, { APP_SECRET: "x".repeat(40), CREW_CODE_KNUT: hashCode("KNUT-CODE-1111"), CREW_CODE_OLGA: hashCode("OLGA-CODE-2222") });
  db = fresh();
});
const is = (who: string) => ({ crew: "first", who }), who = async (c: Promise<{ who: string | null } | null>) => (await c)?.who ?? null;
const E = (date: string, who: string, kind: string, more = {}) => ({ id: `${date}-${kind}-${who}`, entry: { date, who, kind, ...more } as never });

test("codes, tokens and cookies", async () => {
  const s = fresh();
  assert.equal(await useCode(s, "nope"), null); assert.equal(await useCode(s, "WRONGCODE99"), null); assert.equal(await useCode(s, {}), null);
  assert.deepEqual(await Promise.all([1, 2, 3].map(() => useCode(s, "knut code 1111"))).then((r) => r.filter(Boolean)), [is("knut")], "a first code works once"); assert.equal(await useCode(s, "KNUTCODE1111"), null);
  const n = await newCode(s, is("olga")); assert.match(n.code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/); assert.ok(!JSON.stringify(await s.read("sign-ins", {})).includes(n.code.replace("-", "")), "only its hash is kept");
  assert.deepEqual(await useCode(s, n.code.toLowerCase()), is("olga")); assert.equal(await useCode(s, n.code), null);
  const late = await newCode(s, is("olga")), clock = Date.now; Date.now = () => clock() + 11 * 60_000; assert.equal(await useCode(s, late.code), null, "ten minutes"); Date.now = clock;
  assert.equal(await useCode(s, "PREVIEW-KNUT"), null, "a preview's code opens nothing real");
  process.env.PREVIEW = "yes"; assert.equal(await who(useCode(s, "PREVIEW-ADA")), "ada"); assert.equal(await who(useCode(s, "PREVIEW-ADA")), "ada"); assert.equal(await useCode(s, "OLGA-CODE-2222"), null); delete process.env.PREVIEW;
  const t = sign("phone", { sub: "olga", mark: await mark(s, is("olga")) }, 60);
  assert.deepEqual(await personOf(s, open("phone", t)), is("olga"), "a phone from before there were crews stays signed in"); assert.equal(open("access", t), null, "one kind never passes for another");
  assert.equal(open("phone", t.slice(0, -2) + "aa"), null); assert.equal(open("phone", t, Date.now() + 61_000), null);
  const c = await phoneCookie(s, O, is("knut")); assert.match(c, /^__Host-crew=.*HttpOnly; SameSite=Strict.*Secure/);
  const r = new Request(O, { headers: { cookie: c.split(";")[0] } }); assert.deepEqual(await phonePerson(s, r, O), is("knut"));
  const old = process.env.CREW_CODE_KNUT; process.env.CREW_CODE_KNUT = hashCode("NEW"); assert.equal(await phonePerson(s, r, O), null, "a new code signs the old phone out"); process.env.CREW_CODE_KNUT = old;
});

test("the log takes your own entries only, and tells the other phone", async () => {
  assert.equal(refuse(E("2026-12-28", "olga", "lap"), "knut"), "not_yours"); assert.equal(refuse(E("2026-02-30", "knut", "lap"), "knut"), "bad_id");
  assert.equal(refuse({ id: "2026-12-28-lap-knut", entry: { date: "2026-12-27", who: "knut", kind: "lap" } }, "knut"), "bad_entry");
  assert.equal(refuse({ id: "2026-12-28-lap-knut'; drop table log", entry: null }, "knut"), "bad_id"); assert.equal(refuse(null, "knut"), "bad_id");
  assert.equal(refuse(E("2026-12-28", "knut", "lap", { track: "x".repeat(41_000) }), "knut"), "too_big");
  const a = await write(db, [E("2026-12-28", "knut", "lap", { ms: 90_000, track: [1, 2] }), E("2026-12-28", "olga", "lap")], is("knut"));
  assert.deepEqual([a.saved.length, a.refused[0].why], [1, "not_yours"]);
  const first = await since(db, "first", 0); assert.equal(first.changes.length, 1);
  await write(db, [{ id: "2026-12-28-lap-knut", entry: null }], is("knut"));
  const next = await since(db, "first", first.rev); assert.deepEqual(next.changes, [{ id: "2026-12-28-lap-knut", entry: null }]); assert.equal((await entries(db, "first")).length, 0);
  assert.equal((await since(db, "first", next.rev)).changes.length, 0);
});

test("streaks forgive one day in seven", () => {
  const on = (...d: string[]) => d.map((x) => ({ date: x, who: "knut", kind: "lap" }) as never);
  assert.equal(streak(on("2026-12-28", "2026-12-27", "2026-12-25"), "2026-12-28"), 3); assert.equal(streak(on("2026-12-28", "2026-12-26", "2026-12-24"), "2026-12-28"), 2);
  assert.equal(streak(on("2026-12-27"), "2026-12-28"), 1); assert.equal(streak([], "2026-12-28"), 0);
  const s = stats([{ date: "2026-12-28", who: "knut", kind: "lap", ms: 90_000 }, { date: "2026-12-28", who: "olga", kind: "lap", ms: 80_000 }, { date: "2026-12-28", who: "both", kind: "lesson", lesson: "steer" }], "2026-12-28", { knut: "Knut", olga: "Olga" });
  assert.equal(s.races.won.Olga, 1); assert.equal(s.races.latest?.times.Knut, "1:30"); assert.deepEqual((s.people.Olga as never as { lessonsDone: string[] }).lessonsDone, ["steer"]);
});

test("an app's sign-in: only apps we know, only with a yes, each code once", async () => {
  assert.ok(allowedRedirect(BACK)); for (const good of ["http://localhost:4567/callback", "http://127.0.0.1:6274/oauth/callback", "https://chatgpt.com/connector_platform_oauth_redirect", "https://chatgpt.com/connector/oauth/a_1-B"]) assert.ok(allowedRedirect(good), good);
  for (const bad of ["https://evil.example/cb", "https://claude.ai.evil.example/api/mcp/auth_callback", "https://claude.ai/other", "http://localhost:1/callback?x=1", "javascript:alert(1)", "http://evil.example/callback", "https://chatgpt.com/connector/oauth/x/../../y", "https://chatgpt.com.evil.example/connector/oauth/x", "https://chatgpt.com/share/x", "http://localhost:1/"]) assert.equal(allowedRedirect(bad), false, bad);
  const reg = (uris: string[]) => register(new Request(O + "/oauth/register", { method: "POST", body: JSON.stringify({ redirect_uris: uris, client_name: "Claude<script>" }) }));
  assert.equal((await reg(["https://evil.example/cb"])).status, 400);
  const made = await (await reg([BACK])).json() as { client_id: string; client_name: string }; assert.equal(made.client_name, "Claudescript");
  const verifier = "v".repeat(50), q = new URLSearchParams({ client_id: made.client_id, redirect_uri: BACK, response_type: "code", code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"), state: "s\"<1", resource: O + "/mcp" });
  const yesFor = (r: Request): Vouch => (yes) => vouch(db, yes, r, O), asks = (r: Request) => authorize(r, O, yesFor(r)), ask = await asks(new Request(`${O}/oauth/authorize?${q}`)), html = await ask.text(); assert.equal(ask.status, 200); assert.ok(!html.includes('s"<1')); assert.match(html, /claude\.ai/);
  const post = (code: string, origin = O, p = q) => asks(new Request(O + "/oauth/authorize", { method: "POST", headers: { origin }, body: new URLSearchParams([...p, ["crew_code", code]]).toString() }));
  assert.equal((await post("wrong")).status, 401); assert.equal((await post("OLGACODE2222", "https://evil.example")).status, 403);
  const away = new URLSearchParams(q); away.set("redirect_uri", "https://claude.com/api/mcp/auth_callback"); assert.equal((await post("OLGACODE2222", O, away)).status, 400, "a redirect the client didn't register");
  const yes = await post("OLGACODE2222"), to = new URL(yes.headers.get("location")!); assert.equal(yes.status, 303); assert.equal(to.searchParams.get("state"), 's"<1');
  const swap = (more: Record<string, string>) => token(new Request(O + "/oauth/token", { method: "POST", body: new URLSearchParams({ client_id: made.client_id, ...more }).toString() }), O, db);
  const good = { grant_type: "authorization_code", code: to.searchParams.get("code")!, redirect_uri: BACK, code_verifier: verifier };
  assert.equal((await swap({ ...good, code_verifier: "w".repeat(50) })).status, 400);
  const t = await (await swap(good)).json() as { access_token: string; refresh_token: string }; assert.deepEqual((await reader(db, t.access_token, O))?.me, is("olga")); assert.deepEqual((await linksOf(db, is("olga"))).map((l) => [l.app, l.host]), [["Claude", "claude.ai"]], "the page and the list name the app by where the answer goes, not by what it calls itself");
  assert.equal((await swap(good)).status, 400, "a code works once"); assert.equal(await reader(db, t.access_token, "https://other.example"), null); assert.equal(await reader(db, t.refresh_token, O), null);
  const again = await swap({ grant_type: "refresh_token", refresh_token: t.refresh_token }); assert.equal(again.status, 200); assert.equal((await swap({ grant_type: "refresh_token", refresh_token: t.refresh_token })).status, 400);
  // One from before connections could be ended gets a line of its own when it renews, and is ended like any other.
  const olds = { ...(await claimsFor(db, is("olga"))), client: open("client", made.client_id)!.jti, aud: O + "/mcp" }; assert.deepEqual(await reader(db, sign("access", olds, 60), O), { me: is("olga"), link: null });
  const now = await (await swap({ grant_type: "refresh_token", refresh_token: sign("refresh", olds, 60) })).json() as { access_token: string; refresh_token: string }, all = await linksOf(db, is("olga")); assert.equal(all.length, 2); assert.equal((await reader(db, now.access_token, O))?.link, all[0].id);
  assert.equal(await unlink(db, is("knut"), all[0].id), false, "nobody ends somebody else's"); assert.equal(await unlink(db, is("olga"), all[0].id), true); assert.equal(await reader(db, now.access_token, O), null); assert.equal((await swap({ grant_type: "refresh_token", refresh_token: now.refresh_token })).status, 400);
  // Saying yes as whoever is signed in takes the cookie and our own page. No leads back, and says so.
  const say = (more: [string, string][], h: Record<string, string>) => asks(new Request(O + "/oauth/authorize", { method: "POST", headers: h, body: new URLSearchParams([...q, ...more]).toString() })), cookie = (await phoneCookie(db, O, is("knut"))).split(";")[0];
  assert.equal((await say([["as", "phone"]], { origin: O })).status, 401); assert.equal((await say([["as", "phone"]], { cookie })).status, 403); assert.equal((await say([["as", "phone"]], { cookie, origin: "null" })).status, 403); assert.equal((await say([["passkey", "{}"]], { cookie, origin: O })).status, 401);
  const phone = await say([["as", "phone"]], { cookie, origin: O }); assert.equal(phone.status, 303); assert.match(phone.headers.get("location")!, /^https:\/\/claude\.ai\/api\/mcp\/auth_callback\?code=[^&]+&state=s/);
  const no = new URL((await say([["as", "no"]], { origin: O })).headers.get("location")!).searchParams; assert.deepEqual([no.get("error"), no.get("code"), no.get("iss")], ["access_denied", null, O]);
  assert.equal(await spendOnce(db, "one", Date.now() / 1000 + 60), true); assert.equal(await spendOnce(db, "one", Date.now() / 1000 + 60), false);
});

test("wind: units, spans, daylight, one source at a time", async () => {
  const now = Date.parse("2026-12-28T20:10:00Z"), v = (value: number) => [{ validTime: "2026-12-28T18:00:00+00:00/P1DT2H", value }];
  assert.deepEqual(span("2026-12-28T18:00:00+00:00/PT3H30M"), [Date.parse("2026-12-28T18:00:00Z"), Date.parse("2026-12-28T21:30:00Z")]); assert.equal(span("nonsense"), null);
  assert.equal(isDark(Date.parse("2026-12-28T20:00:00Z")), false); assert.equal(isDark(Date.parse("2026-12-29T04:00:00Z")), true);
  assert.equal(isDark(Date.parse("2026-12-29T00:45:00Z")), false, "sunset is about 16:58 in Richmond"); assert.equal(isDark(Date.parse("2026-12-29T01:20:00Z")), true);
  const grid = { properties: { windSpeed: { uom: "wmoUnit:km_h-1", values: v(18.52) }, windGust: { uom: "wmoUnit:km_h-1", values: v(27.78) }, windDirection: { values: v(270) }, visibility: { values: v(16093.44) }, probabilityOfPrecipitation: { values: v(5) } } };
  const f = fromNws(grid, null, now)!; assert.deepEqual([f.hours[0].kn, f.hours[0].gust, f.hours[0].from, f.hours[0].miles, f.hours.length], [10, 15, 270, 10, 13]);
  assert.equal(f.alerts, null, "no answer about warnings isn't the same as no warnings"); assert.deepEqual(fromNws(grid, { features: [] }, now)!.alerts, []);
  const asked: string[] = [];
  const get = (async (u: string) => { asked.push(new URL(u).host); return Response.json(/\/points\//.test(u) ? { properties: { forecastGridData: "https://api.weather.gov/gridpoints/MTR/85,110" } } : /accuweather/.test(u) ? [{ EpochDateTime: now / 1000, IsDaylight: true, IconPhrase: "Sunny", Wind: { Speed: { Value: 11.5 }, Direction: { Degrees: 250 } }, WindGust: { Speed: { Value: 17.3 } } }] : /alerts/.test(u) ? { features: [] } : grid); }) as typeof fetch;
  const game = await wind(db, "game", { get, key: "k", now }); assert.equal(game.source, "AccuWeather"); assert.equal(game.hours[0].kn, 10);
  const claude = await wind(db, "claude", { get, key: "k", now }); assert.equal(claude.source, "NWS", "AccuWeather's data never reaches Claude");
  const n = asked.length; await wind(db, "claude", { get, now }); assert.equal(asked.length, n, "kept for 30 minutes");
  let calls = 0; const down = (async () => { calls++; throw new Error("down"); }) as unknown as typeof fetch;
  assert.equal((await wind(db, "open", { get, key: "k", now })).source, "NWS", "a phone that isn't signed in gets the free forecast");
  assert.equal((await wind(db, "claude", { get: down, now: now + 2 * 3_600_000 })).source, "NWS", "an earlier forecast is better than none");
  await assert.rejects(wind(db, "claude", { get: down, now: now + 9 * 3_600_000 }));
  const before = calls; for (let i = 1; i < 6; i++) await assert.rejects(wind(db, "open", { get: down, now: now + 9 * 3_600_000 + i * 5000, pause: 1 })); assert.equal(calls, before, "a service that fails is asked once a minute at most");
  const half = (async (u: string, o: unknown) => { if (/alerts/.test(u)) throw new Error("down"); return (get as any)(u, o); }) as unknown as typeof fetch;
  const without = await wind(fresh(), "open", { get: half, now }); assert.equal(without.hours[0].kn, 10); assert.equal(without.alerts, null, "the wind still comes, and says that nobody could look for warnings");
  const s = fresh(), from = asked.length;
  const many = await Promise.all(Array.from({ length: 12 }, () => wind(s, "open", { get, now, pause: 20 }))); assert.ok(many.every((f) => f.source === "NWS")); assert.equal(asked.length - from, 3, "twelve phones at once are one question");
});
