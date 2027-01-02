// Everything that shines at night in the 3D view: the boats' lights, the buoy, the shore, the stars and the moon. Each is one
// square that the glow shader draws (nalu/shaders.js). The brightest near the water also light the waves, and the boat's own
// light her rails. While the sea is blood, the lamps are torches: a flame each, by day too, in the lamp's own color, so a boat still shows
// which side you see. No page code in here.
import { lampsOn, lightsOf, lit, starsAt } from './sky.js'
import { FLEET, atWork, flashing, isBig, isHuge } from './fleet.js'
import { caught, turning } from './turning.js'
export const MOST = 460   // squares at a time, the size of the table on the graphics side
const rad = Math.PI / 180, { sin, cos, hypot, min, max, abs, floor } = Math
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const COLOR = { '#ff3b30': light('#ff2a20'), '#24e06a': light('#12f07a'), '#fff3d6': light('#ffe9bd'), buoy: light('#ffc23d'), warm: light('#ffc27a'), cold: light('#dfe9ff'), blue: light('#2f6bff') }
// A torch burns in the color of the lamp it stands for. Copper in the pitch makes a green one, strontium a red one, and copper with salt a blue one.
const FIRE = { '#ff3b30': [1, 0.15, 0.06], '#24e06a': [0.05, 0.74, 0.22], '#fff3d6': [1, 0.45, 0.07], buoy: [1, 0.58, 0.1], blue: [0.08, 0.24, 1] }
// Whoever owes a circle for a touch is on fire until it's sailed (contact.js). Only while the sea is blood, and nobody is hurt by it.
const BLAZE = [[0, 1.1, 2.1, 2.2], [-0.7, 1.0, 0.5, 2.6], [0.7, 1.0, -0.7, 2.4], [0, 1.2, -2.2, 2.8], [0, 3.6, 0.9, 1.7]], EMBERS = [1, 0.36, 0.05]
const linear = (c) => c.map((v) => v ** 2.2)

function shoreLights(spot) {
  const out = []; let r = 11; const next = () => (r = (r * 16807) % 2147483647) / 2147483647
  const lines = spot.world ? spot.nearShores?.length ? spot.nearShores : spot.shores : [spot.shore]
  // One every couple of hundred metres, a little inland. Which ones, nobody knows: they're made up, on the real shore.
  for (const l of lines) for (let i = 1; i < l.length; i++) {
    const [ax, az] = l[i - 1], dx = l[i][0] - ax, dz = l[i][1] - az, d = hypot(dx, dz)
    for (let at = next() * 260; at < d; at += 90 + next() * 330) {
      const inland = 14 + 190 * next() ** 2, x = ax + dx * at / d - inland * dz / d, z = az + dz * at / d + inland * dx / d
      out.push([x, 3 + inland * 0.05 + 5 * next(), z, 0.5 + 2.6 * next() ** 3, next() < 0.72 ? COLOR.warm : COLOR.cold, next()])
    }
  }
  // The East Bay hills behind Richmond.
  if (!spot.world) for (let i = 0; i < 46; i++) { const k = next() * 3, [a, b] = [[[4000, 9000], [6500, 4000], [8300, -1500], [9800, -7000]][Math.floor(k)], [[6500, 4000], [8300, -1500], [9800, -7000], [11500, -13000]][Math.floor(k)]], q = k % 1, up = next(), [x, z] = spot.turn([a[0] + (b[0] - a[0]) * q - 1900 + 1500 * up, a[1] + (b[1] - a[1]) * q]); out.push([x, 20 + 230 * up, z, 3 + 9 * next(), COLOR.warm, next()]) }
  return out
}
/* Windows with somebody in: [x, y, z] and which way they look, 1 to starboard, -1 to port, 2 ahead, -2 astern. Not every one, because some people sleep.
   ends: rows across the front and the back of a house. sides: rows along it. The places come from nalu/fleet.js. */
const some = (list) => list.filter((_, i) => (i * 7 + 3) % 5 > 1)
const ends = (z0, z1, ys, xs) => some([[z1 + 0.4, 2], [z0 - 0.4, -2]].flatMap(([z, to]) => ys.flatMap((y) => xs.map((x) => [x, y, z, to]))))
const sides = (x, ys, z0, z1, many) => some([1, -1].flatMap((to) => ys.flatMap((y) => Array.from({ length: many }, (_, i) => [to * (x + 0.4), y, z0 + (z1 - z0) * (i + 0.5) / many, to]))))
const WINDOWS = {
  motor: sides(1.3, [1.95], -1.8, 0.7, 3), fishing: [...sides(1.75, [2.5], 0, 3.2, 3), ...ends(0, 3.7, [5.1], [-1, 1])], tug: [...sides(3.6, [3.5], -4, 6.6, 5), ...sides(2.8, [5.9], -0.8, 5, 3)],
  ferry: [...sides(4.65, [4.1], -14.8, 11, 11), ...sides(4.1, [6.5], -7.4, 8.4, 7), ...ends(-15.5, 13, [4.1], [-3, 0, 3])], coaster: [...ends(-40, -30, [6.6, 9.2], [-4, -1.5, 1.5, 4]), ...sides(5.8, [6.6, 9.2], -39, -31, 3)],
  ship: [...ends(-78, -62, [12.5, 15.4, 18.3, 21.2, 24.1], [-9, -4.5, 0, 4.5, 9]), ...sides(12, [12.5, 15.4, 18.3, 21.2, 24.1], -77, -63, 3)], tanker: [...ends(-78, -61, [9.4, 12.2, 15, 17.7, 20.5], [-9, -4.5, 0, 4.5, 9]), ...sides(12.5, [9.4, 12.2, 15, 17.7, 20.5], -77, -62, 3)],
  pilot: [...sides(1.5, [2], -2.4, 2.3, 4), ...ends(-1.6, 2.2, [3.5], [-0.8, 0.8])], rescue: [...sides(1.7, [2.15], -2, 2.2, 4), ...ends(-2, 1.6, [3.5], [-0.7, 0.7])], patrol: [...sides(1.65, [2.05], -2.8, 3, 5), ...ends(-2.2, 2.3, [3.5], [-0.8, 0.8])],
  cutter: [...sides(5.2, [6.6], -16, 2, 9), ...sides(4.7, [9.5], -4, 13, 7), ...ends(-6, 14.6, [9.5], [-3, 0, 3])], warship: sides(5.3, [15.6], 17, 24, 4),
  liner: [...sides(15.3, [18, 20.9, 23.8, 26.7, 29.6, 32.5], -96, 68, 17), ...sides(16, [6.4, 9.4], -108, 60, 10)],
}

export function createLamps() {
  const data = new Float32Array(MOST * 12), lampAt = new Float32Array(32), lampLight = new Float32Array(24), spillAt = new Float32Array(16), spillLight = new Float32Array(12)
  let n = 0, shore = null, shoreOf = null, near = [], nearAt = null, stars = [], starsOf = null
  const put = (x, y, z, kind, [r, g, b], strength, p = 0, q = 0, s = 0, t = 0) => { if (n < MOST) { data.set([x, y, z, kind, r, g, b, strength, p, q, s, t], n * 12); n++ } }
  /** Fills the scene's tables for one frame. scene.turned: how far the sea has turned to blood (turning.js). lies: asks the view how everything lies on the waves, { own, marks, others }, each [metres up, bow up, over to starboard], because a light goes where its boat or buoy goes. few: a phone that can't keep up gets fewer stars, shore lights and lights on the waves. */
  return function fill(scene, b, course, few = false, clock = b.t, lies = /** @type {null | (() => any)} */ (null), still = false) {
    const sky = course.sky, turned = scene.turned ?? turning(scene.blood ?? 0), own = turned.night; n = 0
    Object.assign(scene, { sparks: { data, count: 0, fire: own }, lampCount: 0, spill: { spillCount: 0 }, 'lampAt[0]': lampAt, 'lampLight[0]': lampLight })
    const bright = !own && (!sky || sky.height > 4), works = (b.others ?? []).filter(atWork)
    if (bright && !works.length) return
    // While the sea turns, the electric lights go out before the torches catch, and those near the boat catch first.
    const dark = own ? 1 : sky ? min(1, max(0, (2 - sky.height) / 10)) * turned.lamps : 0, burns = (p, nth = -1) => own ? caught(turned.at, nth, nth < 0 ? hypot(p[0] - b.x, p[2] - b.z) : 0) : 0, on = own || lit(sky), [cx, cz] = scene.camera.pos, eye = scene.camera.height, wet = []
    // Where a point of a boat or a buoy is, in metres from its own middle: over to one side first, then the bow up, then round to where it faces.
    const now = on || works.length ? lies?.() : null, flat = [0, 0, 0], her = now?.own ?? [0, 0, (b.heel ?? 0) * rad], poses = new Map((b.others ?? []).map((o, i) => [o, now?.others[i] ?? flat])).set(b, her)
    const at = (o, [px, py, pz], [up, trim, list] = poses.get(o) ?? flat) => {
      const s = sin((o.h ?? 0) * rad), c = cos((o.h ?? 0) * rad), side = px * cos(list) + py * sin(list), high = py * cos(list) - px * sin(list), long = pz * cos(trim) - high * sin(trim)
      return [o.x + side * c + long * s, up + high * cos(trim) + pz * sin(trim), o.z - side * s + long * c]
    }
    // A blue light shows by day too, only weaker. Nothing else is lit then.
    const blue = bright ? 0 : flashing(clock, still)
    for (const o of works) {
      const p = at(o, FLEET[o.kind].blue), k = flashing(clock, still), seen = max(dark, 0.6), far = FLEET[o.kind].far
      if (k > 0.02 && !own) put(...p, 0, COLOR.blue, k * seen, isBig(o.kind) && FLEET[o.kind].long > 50 ? 0.3 : 0.12, 2.5 * far, 0.82, 0.5)
      if (blue) { const d2 = (p[0] - cx) ** 2 + (p[2] - cz) ** 2 + (p[1] + eye) ** 2; wet.push({ p, color: COLOR.blue, power: 1.6 * far * blue, e: far * blue / (d2 + 60) }) }
    }
    if (bright) { scene.sparks.count = n; return }
    // Boats first: if there were ever too many lights, a far window is the one to miss.
    // The air pulls a flame along, seen from where you look. On the boat it's the wind she makes too.
    const yaw = scene.camera.yaw ?? 0, blow = (vx, vz) => max(-1, min(1, (vx * cos(yaw) - vz * sin(yaw)) / 9)), wind = -(course.wind?.speed ?? 8) * 0.514
    const flicker = (beat) => still ? 0.9 : 0.86 + 0.14 * sin(clock * 11 + beat * 3) * sin(clock * 6.3 + beat)
    const flame = (p, hue, tall, strength = 1, lean = blow(0, wind), nth = -1) => { const beat = (abs(p[1]) * 7.3 + hue[1] * 5) % 9, fire = burns(p, nth); if (fire > 0.03) put(...p, 4, hue, min(1, strength * 3) * min(1, fire * 2), tall * fire * (0.45 + 0.55 * strength) * flicker(beat), lean, beat, still ? -dark - 0.001 : dark) }
    const lamp = (p, color, strength, power, size, torch = false) => {
      // Near by you see the flame, far off only its light.
      const fire = own && torch ? burns(p) : 1, far = own && torch ? fire * min(1, max(0, (hypot(p[0] - cx, p[2] - cz) - 60) / 120)) : 1
      put(...p, 0, color, dark * strength * far, size, power * strength, 0.82, 0.5)
      const d2 = (p[0] - cx) ** 2 + (p[2] - cz) ** 2 + (p[1] + eye) ** 2; wet.push({ p, color, power: power * strength * fire * max(1, Math.sqrt(d2) / 30) ** 1.1, e: power * strength / (d2 + 60) })
    }
    if (on) {
      const show = (o, kind) => {
        const toward = Math.atan2(cx - o.x, cz - o.z) / rad, is = FLEET[kind], power = is?.far ?? 1
        for (const l of lightsOf(kind, o.h, toward)) {
          const p = at(o, l.at)
          lamp(p, COLOR[l.color], l.strength, power, isHuge(kind) ? 0.5 : isBig(kind) ? 0.2 : 0.055, true)
          if (o !== b) flame(p, FIRE[l.color], is?.torch ?? 1, l.strength)
        }
      }
      for (const o of b.others ?? []) {
        show(o, o.kind)
        if (own && atWork(o)) flame(at(o, FLEET[o.kind].blue), FIRE.blue, FLEET[o.kind].torch * 1.4, 0.35 + 0.65 * flashing(clock, still))
        if (own && (o.owes > 0 || o.owes === true)) BLAZE.forEach(([x, y, z, tall]) => flame(at(o, [x, y, z]), EMBERS, tall))
      }
      show(b, 'sloop')
      // Lit windows, on the nearest boats first and never so many that the stars or the shore go out.
      let left = 90
      const by = (o) => hypot(o.x - cx, o.z - cz), homes = (b.others ?? []).filter((o) => WINDOWS[o.kind]).sort((p, q) => by(p) - by(q))
      for (const o of homes) {
        const side = Math.atan2(cx - o.x, cz - o.z) - o.h * rad, glow = dark * 0.75 * (own ? burns([o.x, 0, o.z]) : 1), huge = isHuge(o.kind)
        for (const [x, up, z, face] of WINDOWS[o.kind]) if (left > 0 && (abs(face) > 1 ? cos(side) : sin(side)) * face > 0.05) { left--; put(...at(o, [x, up, z]), 0, COLOR.warm, glow, huge ? 0.5 : 0.3, huge ? 0.12 : 0.05, 0.2, 0.5) }
      }
      // The mark you sail for flashes yellow once every 2.5 seconds, as special buoys do.
      // Her own torches burn on all sides, because you stand among them.
      // It goes down as she comes round.
      if (own && b.owes) BLAZE.forEach(([x, y, z, tall], i) => { const p = at(b, [x, y, z]), k = 1 - 0.75 * min(1, abs(b.owes.sum) / 350); flame(p, EMBERS, tall * k); if (i < 2) wet.push({ p, color: EMBERS, power: 5 * k * flicker(i), e: 0.08 }) })
      if (own) for (const [nth, l] of lampsOn('sloop').entries()) {
        const [x, y, z] = l.at, fire = caught(turned.at, nth), p = at(b, [x + Math.sign(x) * 0.06, y + 0.4, z]), way = (b.v ?? 0) * 0.514
        flame(p, FIRE[l.color], FLEET.sloop.torch, 1, blow(-way * sin(b.h * rad), wind - way * cos(b.h * rad)), nth)
        if (fire) wet.push({ p, color: FIRE[l.color], power: 2.6 * fire * flicker(z), e: 0.05 })
        // Embers: they come off the flame, go with the wind and burn out.
        if (fire > 0.5 && !still) for (let i = 0; i < (few ? 4 : 9); i++) {
          const life = 1.7 + 0.9 * ((i * 0.37) % 1), at = clock / life + i * 0.618 + z, k = at % 1, r = (j) => { const v = sin(floor(at) * 12.9 + i * 78.2 + j * 37.7) * 43758.5; return v - floor(v) - 0.5 }, t = k * life
          const drag = 0.62, gone = [-way * sin(b.h * rad) * t * drag, wind * t * drag * 0.8 - way * cos(b.h * rad) * t * drag]
          put(p[0] + gone[0] + r(1) * 0.9 * t + 0.16 * sin(t * 7 + i), p[1] + 0.7 + t * (1.5 + r(2)), p[2] + gone[1] + r(3) * 0.9 * t, 0, [1, 0.42 - 0.2 * k, 0.08], (1 - k) * min(1, k * 8), 0.015, 0.002 + 0.004 * abs(r(4)), 0.6, 0.5)
        }
      }
      // And some that drift by on their own, from somewhere to windward.
      if (turned.moon > 0.2 && !still) for (let i = 0; i < (few ? 10 : 26); i++) {
        const w = 26, wrap = (v, c) => c + ((v - c) % w + 1.5 * w) % w - w / 2, a = i * 2.4
        put(wrap(i * 7.31 + 1.4 * sin(clock * 0.31 + a), cx), 0.5 + (i * 0.93 + clock * 0.42) % 9, wrap(i * 11.7 + clock * wind * 0.45, cz), 0, [1, 0.34, 0.06], (0.4 + 0.35 * sin(clock * 2.1 + a)) * turned.moon, 0.015, 0.0012 + 0.0024 * ((i * 0.37) % 1), 0.5, 0.5)
      }
      const m = course.marks[b.next], f = (b.t % 2.5) / 0.5, flash = f < 1 ? min(1, 5 * f, 4 * (1 - f)) : 0
      if (m && m.show !== false) {
        const p = at({ x: m.show?.[0] ?? m.x, z: m.show?.[1] ?? m.z }, [0, 5.3, 0], now?.marks[scene.marks?.findIndex((o) => o.lit)] ?? flat)
        if (flash > 0) lamp(p, COLOR.buoy, flash, 2.2, 0.12, true)
        // Its torch flares where the lamp flashes.
        if (!Array.isArray(m.show)) flame(p, FIRE.buoy, 3.2, 0.35 + 0.65 * flash)
      }
      for (const w of course.spot?.walls ?? []) if (w.kind === 'light' && w.color !== 'white') {
        const p = [w.line[0][0], 6.9, w.line[0][1]], hue = w.color === 'red' ? '#ff3b30' : '#24e06a', shows = (b.t + (w.color === 'red' ? 0 : 1.2)) % 3 < 1.4
        if (shows) lamp(p, COLOR[hue], 1, 2.2, 0.12, true)
        flame(p, FIRE[hue], 2.4, shows ? 1 : 0.35)
      }
      // On her own rails, whoever looks, and the compass in the cockpit.
      const rails = [...lampsOn('sloop').map((l, nth) => { const fire = own ? caught(turned.at, nth) : 0; return [at(b, [l.at[0], l.at[1] + (own ? 0.9 : 0), l.at[2]]), linear(own ? FIRE[l.color] : COLOR[l.color]), own ? fire * (0.075 + 0.1 * flicker(l.at[2])) : 0.075, own ? 0.42 : 0.12] }), [at(b, [0, 1.12, -0.75]), [1, 0.16, 0.06], 0.02, 0.06]]
      rails.forEach(([p, c, k, soft], i) => { spillAt.set([...p, soft], i * 4); spillLight.set(c.map((v) => v * k * dark), i * 3) })
      scene.spill = { spillCount: rails.length, 'spillAt[0]': spillAt, 'spillLight[0]': spillLight }
    }
    // The stars come out as it gets dark. The moon washes out the faint ones.
    if (own) {
      const a = 24 * rad, e = (9 - 15 * (1 - turned.moon)) * rad   // the low red moon, where deck.js has its light come from. It comes up out of the sea
      put(cos(e) * sin(a), sin(e), cos(e) * cos(a), 2, [1, 0.2, 0.09], 0.8, cos(e) * sin(a) * -1, -sin(e), -cos(e) * cos(a), 15)
    }
    const night = own || !sky ? 0 : min(1, max(0, (-6 - sky.height) / 7)) * turned.dim, moon = sky?.moon ?? { height: -9 }
    if (night > 0) {
      if (starsOf !== sky) { starsOf = sky; stars = starsAt(sky.t, sky.lat, sky.lon).map((s) => { const a = (s.bearing + sky.north) * rad, e = s.height * rad; return [cos(e) * sin(a), sin(e), cos(e) * cos(a), s.mag, s.height] }).sort((p, q) => p[3] - q[3]).slice(0, 170) }
      const wash = moon.height > 0 ? 0.55 * moon.full : 0
      for (const [x, y, z, mag, h] of few ? stars.slice(0, 60) : stars) { const k = night * min(1, h / 14) * max(0, 1.02 - 0.19 * mag - wash * (mag > 1 ? 1 : 0.4)); if (k > 0.03) put(x, y, z, 1, mag < 0.7 && mag > 0.35 ? [1, 0.86, 0.72] : [0.86, 0.92, 1], min(1, k), 0.5 + 0.28 * max(0, 2 - mag), 0.9 + 0.5 * max(0, 2.2 - mag), 0.7) }
    }
    if (!own && moon.height > -0.3 && moon.full > 0.02 && sky.height < 2) {
      const a = moon.bearing * rad, e = max(0, moon.height) * rad, s = sky.bearing * rad, se = sky.height * rad
      put(cos(e) * sin(a), sin(e), cos(e) * cos(a), 2, moon.height < 8 ? [1, 0.86, 0.62] : [1, 0.97, 0.88], (0.35 + 0.65 * moon.full) * turned.dim, cos(se) * sin(s), sin(se), cos(se) * cos(s), 5.2)
    }
    if (course.spot) {
      if (shoreOf !== course.spot) { shoreOf = course.spot; shore = shoreLights(shoreOf); nearAt = null }
      // The nearest ones, looked up again after 60 metres.
      if (!nearAt || hypot(nearAt[0] - cx, nearAt[1] - cz) > 60) { nearAt = [cx, cz]; near = shore.map((l) => [l, hypot(l[0] - cx, l[2] - cz)]).filter(([, d]) => d < 9500).sort((p, q) => p[1] - q[1]).slice(0, 118) }
      for (const [[x, y, z, power, color, beat], d] of few ? near.slice(0, 40) : near) {
        const near = own && d < 450, shows = own ? burns([x, y, z]) : 1
        put(x, y, z, 0, own ? color.map((v, i) => v + (FIRE['#fff3d6'][i] - v) * 0.6) : color, near ? 0 : dark * min(1, shows), 0.35, power, 0.45, beat)
        if (near) flame([x, y, z], FIRE['#fff3d6'], 2.2)
        if (d > 160) put(x, y, z, 3, color, dark * min(1, shows) * min(0.5, 0.16 * power ** 0.5 * (1200 / (d + 400)) ** 0.6), 0.8, 26 + 34 * beat, beat * 900)
      }
    }
    wet.sort((p, q) => q.e - p.e).slice(0, few ? 3 : 8).forEach(({ p, color, power }, i) => { lampAt.set([...p, 0], i * 4); lampLight.set(linear(color).map((v) => v * power * 6 * dark), i * 3); scene.lampCount = i + 1 })
    scene.sparks.count = n
  }
}
