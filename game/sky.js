// Where the sun stands, and what light that gives. For any place and any moment.
const rad = Math.PI / 180, wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180
/** Height over the horizon and bearing from north, in degrees. Good to a few hundredths of a degree. t in milliseconds. */
export function sunAt(t, lat, lon) {
  const days = t / 864e5 - 10957.5, g = (357.529 + 0.98560028 * days) * rad
  const sun = (280.459 + 0.98564736 * days + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, tilt = 23.439 * rad
  const up = Math.asin(Math.sin(tilt) * Math.sin(sun)), along = Math.atan2(Math.cos(tilt) * Math.sin(sun), Math.cos(sun))
  const turn = (18.697374558 + 24.06570982441908 * days) * 15 * rad + lon * rad - along, phi = lat * rad
  return {
    height: Math.asin(Math.sin(phi) * Math.sin(up) + Math.cos(phi) * Math.cos(up) * Math.cos(turn)) / rad,
    bearing: wrap(Math.atan2(-Math.cos(up) * Math.sin(turn), Math.cos(phi) * Math.sin(up) - Math.sin(phi) * Math.cos(up) * Math.cos(turn)) / rad),
  }
}
export const SET = -0.83   // the sun's upper edge touches the horizon
/** day, low sun, dusk (or dawn) and night. From sunset to sunrise a boat shows its lights. */
export const partOf = (height) => height > 6 ? 'day' : height > SET ? 'low' : height > -9 ? 'dusk' : 'night'
export const lit = (sky) => !!sky && sky.height <= SET
/** How dark it is, 0 to 1, for the chart and the page. */
export const darkness = (height) => Math.max(0, Math.min(1, (3 - height) / 12))
/** The sky for a course: from is where the wind comes from, which is straight up in the game. */
export function skyFor(t, place, from) {
  const s = sunAt(t, place.lat, place.lon)
  return { t, lat: place.lat, lon: place.lon, height: s.height, bearing: wrap(s.bearing - from), north: wrap(-from), part: partOf(s.height), dark: darkness(s.height) }
}
/** The next time the sun crosses a height, looking ahead a day. Null where it never does. */
export function crossing(t, lat, lon, height = SET) {
  const over = (x) => sunAt(x, lat, lon).height > height, now = over(t); let a = t
  for (let i = 0; i < 144; i++) { const b = a + 6e5; if (over(b) !== now) { let lo = a, hi = b; while (hi - lo > 2e4) { const m = (lo + hi) / 2; if (over(m) === now) lo = m; else hi = m } return { t: hi, up: !now } } a = b }
  return null
}

/* Navigation lights, from sunset to sunrise (rules 20 to 25). A green or a red light on each side, from straight ahead to a
   little behind the beam, and a white one astern. An engine adds a white light up the mast, and a ship over 50 metres two. */
const RED = '#ff3b30', GREEN = '#24e06a', WHITE = '#fff3d6'
// Where they sit, in metres: to starboard, up, forward.
const LAMPS = {
  sloop: { red: [-0.35, 1.55, 3.9], green: [0.35, 1.55, 3.9], stern: [0, 1.75, -4.3] },
  motor: { red: [-0.35, 1.55, 3.9], green: [0.35, 1.55, 3.9], stern: [0, 1.75, -4.3], mast: [[0, 7.2, 1]] },
  ship: { red: [-12.5, 21, -64], green: [12.5, 21, -64], stern: [0, 12, -91], mast: [[0, 24, 76], [0, 36, -70]] },
}
/** The lights a boat shows to someone at a point, as { color, at }. toward: from the boat to that point, both in degrees. */
export function lightsOf(kind, heading, toward) {
  const has = LAMPS[kind]; if (!has) return []
  const side = wrap(toward - heading), out = [], put = (color, at) => out.push({ color, at })
  // Seen from dead ahead both sides show, as they do on a real boat for a degree or two.
  if (side > -2 && side < 112.5) put(GREEN, has.green)
  if (side < 2 && side > -112.5) put(RED, has.red)
  if (Math.abs(side) < 112.5) for (const m of has.mast ?? []) put(WHITE, m)
  else put(WHITE, has.stern)
  return out
}
