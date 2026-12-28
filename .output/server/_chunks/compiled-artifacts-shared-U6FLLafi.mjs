import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { createRequire } from "node:module";
const __filename = fileURLToPath(import.meta.url);
dirname(__filename);
createRequire(import.meta.url);
const SPOT = {
	lat: 37.907,
	lon: -122.363
};
const RICHMOND = "337216";
const HOUR = 36e5, KMH = 1.852, MPH = 1.15078;
const AGENT = "DailySail/0.1 (personal sailing practice app)";
function span(validTime) {
	const [start, length] = validTime.split("/"), t = Date.parse(start), m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/.exec(length ?? "");
	if (!Number.isFinite(t) || !m) return null;
	return [t, t + (Number(m[1] ?? 0) * 24 + Number(m[2] ?? 0) + Number(m[3] ?? 0) / 60) * HOUR];
}
function valueAt(s, t) {
	for (const v of s?.values ?? []) {
		const at = span(v.validTime);
		if (at && t >= at[0] && t < at[1]) return typeof v.value === "number" ? v.value : null;
	}
	return null;
}
function isDark(t, { lat, lon } = SPOT) {
	const rad = Math.PI / 180, days = t / 864e5 - 10957.5, g = (357.529 + .98560028 * days) * rad;
	const lon0 = (280.459 + .98564736 * days + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, tilt = 23.439 * rad;
	const dec = Math.asin(Math.sin(tilt) * Math.sin(lon0)), ra = Math.atan2(Math.cos(tilt) * Math.sin(lon0), Math.cos(lon0));
	const angle = (18.697374558 + 24.06570982441908 * days) * 15 * rad + lon * rad - ra;
	return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(angle)) < -.0145;
}
function fromNws(grid, alerts, now) {
	const p = grid?.properties ?? {}, knots = (s, v) => v === null ? null : /m_s/.test(s?.uom ?? "") ? v * 1.943844 : v / KMH;
	const hours = [], first = Math.floor(now / HOUR) * HOUR;
	for (let i = 0; i < 13; i++) {
		const t = first + i * HOUR, kn = knots(p.windSpeed, valueAt(p.windSpeed, t)), from = valueAt(p.windDirection, t);
		if (kn === null || from === null) continue;
		const gust = knots(p.windGust, valueAt(p.windGust, t)), seen = valueAt(p.visibility, t);
		hours.push({
			t,
			kn: Math.round(kn),
			gust: Math.round(Math.max(kn, gust ?? kn)),
			from: (Math.round(from) % 360 + 360) % 360,
			miles: seen === null ? null : Math.round(seen / 160.9344) / 10,
			rain: valueAt(p.probabilityOfPrecipitation, t),
			words: "",
			dark: isDark(t + HOUR / 2)
		});
	}
	if (!hours.length) return null;
	return {
		source: "NWS",
		at: now,
		hours,
		alerts: (Array.isArray(alerts?.features) ? alerts.features : []).map((f) => ({
			name: String(f?.properties?.event ?? "").slice(0, 60),
			start: Date.parse(f?.properties?.onset ?? f?.properties?.effective ?? ""),
			end: Date.parse(f?.properties?.ends ?? f?.properties?.expires ?? "")
		})).filter((a) => a.name && Number.isFinite(a.start) && Number.isFinite(a.end)).slice(0, 8)
	};
}
function fromAccuWeather(list, now) {
	const n = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
	const hours = (Array.isArray(list) ? list : []).flatMap((h) => {
		const mph = n(h?.Wind?.Speed?.Value), from = n(h?.Wind?.Direction?.Degrees), t = n(h?.EpochDateTime);
		if (mph === null || from === null || t === null) return [];
		return [{
			t: t * 1e3,
			kn: Math.round(mph / MPH),
			gust: Math.round(Math.max(mph, n(h?.WindGust?.Speed?.Value) ?? mph) / MPH),
			from: Math.round(from) % 360,
			miles: n(h?.Visibility?.Value),
			rain: n(h?.PrecipitationProbability),
			words: String(h?.IconPhrase ?? "").slice(0, 40),
			dark: h?.IsDaylight === false
		}];
	}).slice(0, 13);
	return hours.length ? {
		source: "AccuWeather",
		at: now,
		hours,
		alerts: []
	} : null;
}
async function json(get, url, headers) {
	const r = await get(url, {
		headers,
		signal: AbortSignal.timeout(8e3),
		redirect: "error"
	});
	if (!r.ok) throw new Error(`${new URL(url).host} answered ${r.status}`);
	return r.json();
}
const saved = (s) => s.read("wind", {});
async function askNws(s, get, now) {
	const h = {
		"user-agent": AGENT,
		accept: "application/geo+json"
	};
	const kept = (await saved(s)).grid;
	let grid = kept && now - kept.at < 24 * HOUR ? kept.square : "";
	if (!grid) {
		const p = await json(get, `https://api.weather.gov/points/${SPOT.lat},${SPOT.lon}`, h);
		grid = String(p?.properties?.forecastGridData ?? "");
		if (!/^https:\/\/api\.weather\.gov\/gridpoints\/[A-Z]{3}\/\d+,\d+$/.test(grid)) throw new Error("No forecast square for Richmond.");
		await s.change("wind", {}, (d) => {
			d.grid = {
				square: grid,
				at: now
			};
		});
	}
	const [data, alerts] = await Promise.all([json(get, grid, h), json(get, `https://api.weather.gov/alerts/active?point=${SPOT.lat},${SPOT.lon}`, h).catch(() => null)]);
	return fromNws(data, alerts, now);
}
const askAccuWeather = async (get, key, now) => fromAccuWeather(await json(get, `https://dataservice.accuweather.com/forecasts/v1/hourly/12hour/${RICHMOND}?details=true&metric=false`, { authorization: `Bearer ${key}` }), now);
async function wind(s, use, { get = fetch, key = process.env.ACCUWEATHER_API_KEY, now = Date.now(), pause = 600 } = {}) {
	const tries = [];
	if (use === "game" && key) tries.push(["AccuWeather", () => askAccuWeather(get, key, now)]);
	tries.push(["NWS", () => askNws(s, get, now)]);
	let last = null;
	for (const [name, ask] of tries) {
		const kept = (await saved(s))[name];
		if (kept && now - kept.at < 18e5 && kept.at <= now + 6e4) return kept;
		const old = kept && now - kept.at < 6 * HOUR && kept.hours.at(-1).t > now ? kept : null;
		if (!await s.change("wind", {}, (d) => {
			const at = d.tried?.[name] ?? 0;
			if (now - at < 6e4 && at <= now + 6e4) return false;
			(d.tried ??= {})[name] = now;
			return true;
		})) {
			for (let i = 0; !old && i < 8; i++) {
				const f = (await saved(s))[name];
				if (f && now - f.at < 18e5) return f;
				await new Promise((r) => setTimeout(r, pause));
			}
			if (old) return old;
			continue;
		}
		try {
			const f = await ask();
			if (f) {
				await s.change("wind", {}, (d) => {
					d[name] = f;
				});
				return f;
			}
		} catch (e) {
			last = e;
			console.warn(name, String(e));
		}
		if (old) return old;
	}
	throw new Error("No forecast right now.", { cause: last });
}
export { SPOT, fromAccuWeather, fromNws, isDark, span, valueAt, wind };
