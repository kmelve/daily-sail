// Where the sun stands, and what light that gives. For any place and any moment.
const rad = Math.PI / 180, wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180
/** Height over the horizon and bearing from north, in degrees. Good to a few hundredths of a degree. t in milliseconds. */
export function sunAt(t, lat, lon) {
  const { up, along } = sunFrom(t)
  return stand(t, lat, lon, along, up)
}
function sunFrom(t) {
  const days = t / 864e5 - 10957.5, g = (357.529 + 0.98560028 * days) * rad
  const sun = (280.459 + 0.98564736 * days + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, tilt = 23.439 * rad
  return { up: Math.asin(Math.sin(tilt) * Math.sin(sun)), along: Math.atan2(Math.cos(tilt) * Math.sin(sun), Math.cos(sun)), sun }
}
/** Where something in the sky stands. along and up: its right ascension and declination, in radians. */
function stand(t, lat, lon, along, up) {
  const days = t / 864e5 - 10957.5, turn = (18.697374558 + 24.06570982441908 * days) * 15 * rad + lon * rad - along, phi = lat * rad
  return {
    height: Math.asin(Math.sin(phi) * Math.sin(up) + Math.cos(phi) * Math.cos(up) * Math.cos(turn)) / rad,
    bearing: wrap(Math.atan2(-Math.cos(up) * Math.sin(turn), Math.cos(phi) * Math.sin(up) - Math.sin(phi) * Math.cos(up) * Math.cos(turn)) / rad),
  }
}
/** The moon the same way, good to about a third of a degree, with full from 0 (new) to 1. */
export function moonAt(t, lat, lon) {
  const d = t / 864e5 - 10957.5, sin = (a, b) => Math.sin((a + b * d) * rad), tilt = 23.439 * rad
  const far = (218.316 + 13.176396 * d + 6.289 * sin(134.963, 13.064993) + 1.274 * sin(100.74, 11.316505) + 0.658 * sin(235.7, 24.381498) - 0.186 * sin(357.529, 0.98560028)) * rad, off = 5.128 * sin(93.272, 13.22935) * rad
  const y = Math.sin(far) * Math.cos(off), z = Math.sin(off)
  const up = Math.asin(z * Math.cos(tilt) + y * Math.sin(tilt)), along = Math.atan2(y * Math.cos(tilt) - z * Math.sin(tilt), Math.cos(far) * Math.cos(off))
  const s = stand(t, lat, lon, along, up)
  return { height: s.height - 0.95 * Math.cos(s.height * rad), bearing: s.bearing, full: (1 - Math.cos(off) * Math.cos(far - sunFrom(t).sun)) / 2 }   // it's near enough to look lower from here than from the middle of the Earth
}
/* The brightest stars, as hours, degrees and magnitude, rounded: enough for the Big Dipper, Orion and the North Star to stand where they do. */
const STARS = '6.75,-16.7,-1.5 6.4,-52.7,-.7 14.66,-60.8,-.3 14.26,19.2,0 18.62,38.8,0 5.28,46,.1 5.24,-8.2,.1 7.66,5.2,.4 1.63,-57.2,.5 5.92,7.4,.5 14.06,-60.4,.6 19.85,8.9,.8 12.44,-63.1,.8 4.6,16.5,.9 16.49,-26.4,1 13.42,-11.2,1 7.76,28,1.1 22.96,-29.6,1.2 20.69,45.3,1.3 12.8,-59.7,1.3 10.14,12,1.4 6.98,-29,1.5 7.58,31.9,1.6 12.52,-57.1,1.6 17.56,-37.1,1.6 5.42,6.3,1.6 5.44,28.6,1.7 9.22,-69.7,1.7 5.6,-1.2,1.7 5.68,-1.9,1.8 5.53,-.3,2.2 5.8,-9.7,2.1 12.9,56,1.8 11.06,61.8,1.8 13.79,49.3,1.9 13.4,54.9,2.2 11.03,56.4,2.4 11.9,53.7,2.4 12.26,57,3.3 2.53,89.3,2 14.85,74.2,2.1 .68,56.5,2.2 .15,59.1,2.3 .95,60.7,2.4 1.43,60.2,2.7 1.91,63.7,3.4 3.41,49.9,1.8 2.12,23.5,2 .73,-18,2 .14,29.1,2.1 1.16,35.6,2.1 2.07,42.3,2.1 3.14,41,2.1 11.82,14.6,2.1 10.33,19.8,2.1 15.58,26.7,2.2 20.37,40.3,2.2 20.77,34,2.5 19.51,28,3 19.75,45.1,2.9 17.94,51.5,2.2 23.08,15.2,2.5 23.06,28.1,2.4 .22,15.2,2.8 21.74,9.9,2.4 17.58,12.6,2.1 6.38,-18,2 9.46,-8.7,2 6.63,16.4,1.9 5.99,44.9,1.9 7.14,-26.4,1.8 18.4,-34.4,1.8 18.92,-26.3,2 17.71,-39,2.4 16,-22.6,2.3 14.75,27.1,2.4 3.79,24.1,2.9 8.06,-40,2.2 8.16,-47.3,1.8 8.38,-59.5,1.9 22.14,-47,1.7 20.43,-56.7,1.9 16.81,-69,1.9 12.69,-49,2.2'.split(' ').map((s) => s.split(',').map(Number))
/** The stars over the horizon, as { height, bearing, mag }. The faint ones in between are made up, always the same. */
let all = null
export function starsAt(t, lat, lon) {
  if (!all) {
    let r = 7; const next = () => (r = (r * 16807) % 2147483647) / 2147483647
    all = [...STARS, ...Array.from({ length: 170 }, () => [next() * 24, Math.asin(2 * next() - 1) / rad, 3 + 1.6 * Math.sqrt(next())])]
  }
  return all.map(([h, d, mag]) => ({ ...stand(t, lat, lon, h * 15 * rad, d * rad), mag })).filter((s) => s.height > 1)
}
export const SET = -0.83   // the sun's upper edge touches the horizon
/** day, low sun, dusk (or dawn) and night. From sunset to sunrise a boat shows its lights. */
export const partOf = (height) => height > 6 ? 'day' : height > SET ? 'low' : height > -9 ? 'dusk' : 'night'
export const lit = (sky) => !!sky && sky.height <= SET
/** How dark it is, 0 to 1, for the chart and the page. */
export const darkness = (height) => Math.max(0, Math.min(1, (3 - height) / 12))
/** The sky for a course: from is where the wind comes from, which is straight up in the game. */
export function skyFor(t, place, from) {
  const s = sunAt(t, place.lat, place.lon), m = moonAt(t, place.lat, place.lon)
  return { t, moon: { ...m, bearing: wrap(m.bearing - from) }, lat: place.lat, lon: place.lon, height: s.height, bearing: wrap(s.bearing - from), north: wrap(-from), part: partOf(s.height), dark: darkness(s.height) }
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
  sloop: { red: [-0.35, 1.55, 3.9], green: [0.35, 1.55, 3.9], stern: [0, 1.1, -4.7] },
  motor: { red: [-0.35, 1.55, 3.9], green: [0.35, 1.55, 3.9], stern: [0, 1.1, -4.7], mast: [[0, 7.2, 1]] },
  ferry: { red: [-3.6, 7, 4], green: [3.6, 7, 4], stern: [0, 6, -18.5], mast: [[0, 13, 3]] },
  ship: { red: [-12.5, 21, -64], green: [12.5, 21, -64], stern: [0, 12, -91], mast: [[0, 24, 76], [0, 36, -70]] },
}
/** The lights a boat shows to someone at a point, as { color, at, strength }. toward: from the boat to that point, both in degrees.
    A real lamp doesn't stop at a line: it fades out over a few degrees at the edge of its arc. */
const RUN = 2.5, edge = (over) => Math.max(0, Math.min(1, 0.5 - over / (2 * RUN)))   // half as bright on the line itself
export function lightsOf(kind, heading, toward) {
  const has = LAMPS[kind]; if (!has) return []
  const side = wrap(toward - heading), out = [], put = (color, at, strength) => { if (strength > 0.01) out.push({ color, at, strength }) }
  // From dead ahead both sides show, as they do on a real boat.
  const ahead = (s) => Math.max(0, Math.min(1, 1 - (-s - 1) / 2)) * edge(s - 112.5)
  put(GREEN, has.green, ahead(side)); put(RED, has.red, ahead(-side))
  for (const m of has.mast ?? []) put(WHITE, m, edge(Math.abs(side) - 112.5))
  put(WHITE, has.stern, edge(112.5 - Math.abs(side)))
  return out
}
/** Where a boat's lamps sit, whoever looks: they light the boat itself. */
export const lampsOn = (kind) => { const l = LAMPS[kind]; return l ? [{ color: RED, at: l.red }, { color: GREEN, at: l.green }, { color: WHITE, at: l.stern }] : [] }
