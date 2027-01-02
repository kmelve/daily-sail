// The view from behind the boat, on nalu.js water, or on the one written in Blood where the browser has WebGPU (view.js in blood/).
// Loaded only when asked for, and dropped again if the device can't keep up.
import { turning } from './turning.js'
import { clamp, norm, PACE, blanketed, jibAngle, jibAback, unseen } from './sim.js'
import { createLamps } from './lamps.js'
import { FAIR, flash, murkOf, toward } from './weather.js'
import { berthOf } from './dock.js'
import { createBeat } from './beat.js'
import { heightOf, swellAt } from './sea.js'
const rad = Math.PI / 180, KN = 0.514444, CALM = 0.3   // CALM: how much of the swell is left for somebody who gets seasick

// The sea in nalu's own terms. It takes the steepness of a band of waves, not their height, and
// the middle of that band sits at much shorter waves than the ones that stand highest.
const WIDTH = 0.8, SHORT = Math.exp(-2 * WIDTH ** 2), TALL = 4 / (2 * Math.PI) * SHORT * Math.exp(WIDTH ** 2)
export function seaScene(sea, kn) {
  const L = Math.max(1.2, sea.L), H = Math.max(0.02, sea.H), far = sea.swell, long = far ? 0 : 0.5 * H, short = Math.sqrt(H * H - long * long)
  return {
    waves: clamp(short / (TALL * L), 0.015, 0.26), peak: L * SHORT, waveWidth: WIDTH, tiles: [clamp(6 * L, 41, 72), 4.8, 287],
    // A quarter of the energy goes into longer, straighter crests, so the waves come in groups.
    swell: long * 2 * Math.PI / (4 * 1.35 * L * 1.12), wavelength: 1.35 * L, swellHeading: 180, swellWidth: 0.34, swellSpread: 0.3,
    // Real swell takes that band over, with its own length and side, in a patch wide enough to hold a few of them.
    ...(far ? { swell: far.H * 2 * Math.PI / (4 * far.L * 1.12), wavelength: far.L, swellHeading: 180 + far.way, swellWidth: 0.16, swellSpread: 0.16, tiles: [clamp(6 * L, 41, 72), 4.8, clamp(5 * far.L, 287, 1400)] } : {}),
    ripples: 0.14 * clamp((kn + 1) / 10, 0.35, 1.4), capillaryStrength: 0.088 * clamp((kn + 1) / 10, 0.35, 1.25),
    whitecaps: sea.caps, capSize: short / 4, capWay: [0, -L / sea.T],
  }
}
// What the sails and the tiller look like, from what the boat is doing. Whatever a control changes has to show here (test/drawn.test.ts).
export const rigOf = (b, time) => ({
  boom: b.boom, side: b.side, luff: b.luff, furled: b.furled ?? 0, lowered: b.lowered ?? 0, reef: b.reefing ?? 0, tiller: b.tiller ?? 0, time,
  jibLuff: b.two ? b.jibLuff : b.luff, jib: jibAngle(b), backed: jibAback(b), collapsed: blanketed(b),
})
// Fenders on the side of the dock, and once a line is ashore one from the bow and one from the stern, to the two posts of the
// berth. In the boat's own metres: to starboard, up, ahead.
export function moored(b, slot) {
  const a = b.h * rad, sin = Math.sin(a), cos = Math.cos(a), side = slot.out[0] * cos - slot.out[1] * sin > 0 ? -1 : 1, top = 0.85 + (slot.kind === 'pontoon' ? 0.5 : slot.kind === 'pier' ? 2.1 : 1.8)
  const posts = slot.edge.map(([x, z]) => { const dx = x - slot.out[0] * 0.24 - b.x, dz = z - slot.out[1] * 0.24 - b.z; return [dx * cos - dz * sin, top, dx * sin + dz * cos] }).sort((p, q) => q[2] - p[2])
  return { side, out: b.tied?.fast ? 1 : b.furled ?? 0, posts: b.lines || b.tied?.fast ? posts : null }
}
// A clear afternoon on the Bay: brighter and warmer than the footage nalu's boat scene was matched to,
// with the green-blue of the Bay's water and the small wake of a sailboat at five knots.
const SKY = { exposure: -4.2, colour: 1, warmth: -0.1, lowCover: 0.55, haze: 0.1, sunAzimuth: -20, sunElevation: 48 }
const BLUE = [0.002, 0.022, 0.043], RED = [0.058, 0.0012, 0.0022]   // the light that comes up from below. Red is Brack's doing: see pelican.js
const WATER = { bodyColor: BLUE, glint: 0.1, foam: 0.42, foamLifetime: 1.7, wakeTurbulence: 0.15, wakeWidth: 0.35, wakeHeight: 0.5 }
// After dusk a camera would show next to nothing, and you have to see to sail. So the night is lit like one with a moon: the
// light of day, much weaker and bluer. It comes from where the moon really is, and leaves its path on the water. With no moon
// up, it's darker and there's no path.
const DUSK = -9, NIGHT = { exposure: -7.9, warmth: -0.75, colour: 0.72, lowCover: 0.22, haze: 0.02, glare: 0, disc: 0 }
// While the sea is blood, it's a night of its own, whatever the hour: a low red moon to windward, red haze on the horizon and black water.
const EMBER = { ...NIGHT, exposure: -7.2, haze: 0.5, lowCover: 0.42, sunElevation: 9 }, MOONRISE = 24
const MAST = 10.6, SIDE = 0.75   // the top of the mast in metres, and how far round from the stern you stand ashore
const PACES = { 60: 13, 30: 25 }   // milliseconds of work a frame may take, with room to spare

// kept: what worked on this device last time, { share, fps }. share is lines drawn, as a part of the screen's own.
export async function createDeck(canvas, { small, kept = null, keep = () => {}, blood = null }) {
  const born = performance.now()
  const { landMesh } = await import('./nalu/land.js')
  const { createOcean, createScene, places } = await import('./nalu/nalu.js')
  const ocean = blood ? await blood(canvas, { few: small }) : await createOcean(canvas, { wakeSize: small ? 512 : 1024, thrift: small })
  const scene = createScene('boats')
  Object.assign(scene, {
    capeDory: true, motorBoat: false, followBoat: false, course: null,
    direction: 180, swellHeading: 168, blur: 0, aperture: 0,
    rig: { boom: 0, side: 1, luff: 0, time: 0 }, marks: [], others: [],
  })
  Object.assign(scene.sim, SKY); Object.assign(scene, WATER)
  if (small) scene.skyLines = 720   // the sky is soft, the rest isn't
  const focal = scene.focal
  await ocean.prepare(scene)

  // The sun, the stars and the light of the hour. North and the sun turn with the course, whose wind always comes from the top.
  let skyOf = undefined, shine = WATER.glint   // shine: the light's path on the water, under this sky
  const noon = { ...scene.sim }
  function light(sky) {
    skyOf = sky
    Object.assign(scene.sim, noon); delete scene.sim.hour; delete scene.sim.north; shine = WATER.glint
    if (sky === EMBER) { shine = WATER.glint * 2.4; return void Object.assign(scene.sim, EMBER, { sunAzimuth: MOONRISE + scene.simHeading }) }
    if (!sky) return
    if (sky.height < DUSK) {
      const { height, bearing, full } = sky.moon, up = height > 1 ? full * Math.min(1, height / 12) : 0
      shine = up > 0.1 ? WATER.glint * 1.6 : 0
      return void Object.assign(scene.sim, NIGHT, { exposure: NIGHT.exposure + 0.8 * up, sunElevation: up > 0.1 ? Math.max(16, height) : 58, sunAzimuth: up > 0.1 ? bearing + scene.simHeading : noon.sunAzimuth })
    }
    const at = new Date(sky.t), day = (Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), at.getUTCDate()) - Date.UTC(at.getUTCFullYear(), 0, 1)) / 864e5 + 1
    places.here = { name: 'Here', where: '', latitude: sky.lat, longitude: sky.lon, zone: 0 }
    Object.assign(scene.sim, { place: 'here', day, exposure: noon.exposure - 0.7 * clamp((9 - Math.abs(sky.height - 2)) / 9, 0, 1), hour: at.getUTCHours() + at.getUTCMinutes() / 60, north: sky.north + scene.simHeading, sunElevation: sky.height, sunAzimuth: sky.bearing + scene.simHeading })
  }
  // The weather of a Realistic sail. It comes over gradually, also when you pick another hour. The night's sky has fewer clouds to begin with.
  let air = null, under = scene.sim
  function breathe(weather, clock, dt, still, red) {
    const next = red ? FAIR : weather ?? FAIR
    air = !air || still ? { ...next } : toward(air, next, 1 - Math.exp(-dt / 0.9))
    const murk = murkOf(air.sight), [bright, way] = still ? [0, 0] : flash(clock, air.storm)
    scene.sim.lowCover = clamp(under.lowCover + (air.cover - FAIR.cover) * (under.lowCover < 0.4 ? 0.6 : 1), 0, 1)
    // The older view has only its own two settings for this: how many clouds, and haze.
    if (!blood) scene.sim.haze = under.haze + Math.min(0.5, murk * 220)
    scene.air = { veil: air.veil, murk, rain: still ? 0 : air.rain, snow: still ? 0 : air.snow, flash: bright, flashAt: way }
  }
  const lamps = createLamps()
  let at = 0, shoreOf = null, seaOf = null, eased = false, tick = 0, trail = [], yaw = null, close = 0
  // How many lines to draw. Measured before the first sail, then watched while you sail.
  // full stands in for the canvas's own size while measuring, because the picture ashore is smaller.
  let full = null
  const size = () => full ?? [canvas.clientWidth, canvas.clientHeight]
  const LEAST = 0.3, sharp = () => Math.max(1, size()[1] * Math.min(3, devicePixelRatio || 1))
  const inside = (v) => clamp(v, LEAST, Math.min(1, 1900 / sharp()))
  let share = inside(kept?.share ?? 0.5), best = share, fps = kept?.fps === 30 ? 30 : 60
  let frames = 0, spent = 0, skip = 60, bad = 0, calm = 0, falls = 0, mean = 0, tuned = null
  let weary = false, asked = false, saves = false   // weary: it had to step down since it was measured. asked: that was just now. saves: the screen itself runs at 30
  const beat = createBeat()
  const steps = []   // what changed and when, for the page to show
  const note = (why) => steps.push({ s: Math.round((performance.now() - born) / 1000), lines: Math.round(share * sharp()), fps, why })
  // The boat's path over the last seconds, which nalu needs for the wake.
  scene.voyageAt = (t) => {
    const n = trail.length
    if (!n) return [0, 0, 0, 0]
    const out = (p, dt) => {
      const m = p.v * dt, a = p.h * rad
      return [p.x + Math.sin(a) * m, p.z + Math.cos(a) * m, a, p.v]
    }
    if (t >= trail[n - 1].t) return out(trail[n - 1], Math.min(0.1, t - trail[n - 1].t))
    if (t <= trail[0].t) return out(trail[0], t - trail[0].t)
    let lo = 0, hi = n - 1
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; trail[mid].t <= t ? (lo = mid) : (hi = mid) }
    const p = trail[lo], q = trail[hi], k = (t - p.t) / Math.max(1e-6, q.t - p.t)
    return [p.x + (q.x - p.x) * k, p.z + (q.z - p.z) * k, (p.h + norm(q.h - p.h) * k) * rad, p.v + (q.v - p.v) * k]
  }

  // From the helm: on the windward side, looking forward past the sail. Metres in the boat's own frame.
  const look = { yaw: 0, pitch: 0 }   // where you look, away from ahead, degrees: see gaze.js
  const eye = { x: 0, y: 2.02, z: -3.15 }
  let sits = 0, seat = 0   // seat: the same for whoever you see at the tiller. They sit on one side or the other, and only cross over on a tack
  function fromHelm(b, aspect, hidden) {
    const p = ocean.pose() ?? [0, 0, (b.heel ?? 0) * rad, 0], a = b.h * rad
    eye.x = sits * (blood ? 0.58 : 0.72)   // near enough to the middle that the tiller stays in view, also hard over on a narrow phone
    const x = eye.x * Math.cos(p[2]) + eye.y * Math.sin(p[2]), y = eye.y * Math.cos(p[2]) - eye.x * Math.sin(p[2])
    const up = y * Math.cos(p[1]) + eye.z * Math.sin(p[1]), z = eye.z * Math.cos(p[1]) - y * Math.sin(p[1])
    const last = trail.at(-1)
    scene.camera = { pos: [last.x + Math.cos(a) * x + Math.sin(a) * z, last.z - Math.sin(a) * x + Math.cos(a) * z], yaw: a - sits * 0.1 + look.yaw * rad, height: up + p[0], pitch: (aspect < 1 ? 0.1 : 0.07) - (blood ? 0.05 : 0) + look.pitch * rad }   // Blood shows the tiller, so you look a little lower
    scene.focal = aspect < 1 ? 285 : 330
    scene.level = 270 - (blood ? clamp(360 * hidden, 0, 66) : 0)   // the controls hide the bottom of a phone, so what's above them moves up
  }

  // Looking around from behind: the camera goes round the boat and over it, always with the boat in the middle. It stays above the
  // docks, and comes closer when there's land where it would stand.
  let reach = 1
  function around(b, course, a, behind, above, pitch, dt) {
    const c = 2, far = Math.hypot(behind, above - c), was = Math.atan2(above - c, behind), e = clamp(was - look.pitch * rad, Math.min(was, 0.14), 1.25), on = a + look.yaw * rad
    const flat = far * Math.cos(e), dry = (k) => course.blocked?.(b.x - Math.sin(on) * flat * k, b.z - Math.cos(on) * flat * k)
    let k = 1; while (k > 0.5 && dry(k)) k -= 0.1
    reach += (k - reach) * Math.min(1, dt * 4)
    scene.camera = { pos: [b.x - Math.sin(on) * flat * reach, b.z - Math.cos(on) * flat * reach], yaw: on, height: Math.max(dry(reach) ? above : 0, c + far * Math.sin(e)), pitch: pitch + was - e }
  }

  // From the shore: the whole boat, a little from the side, with the top of the mast and the wake inside the open water.
  function fromShore(b, h, top, bottom) {
    const back = 30, a = yaw * rad + SIDE, up = 4.6, pitch = 0.05, unit = 540 / h, pad = 16
    const high = 270 - top * unit - pad, low = -270 + bottom * unit + pad
    const lift = Math.tan(Math.atan((MAST - up) / back) - pitch), sink = Math.tan(Math.atan((-0.7 - up) / (back - 3)) - pitch)
    scene.camera = { pos: [b.x - Math.sin(a) * back, b.z - Math.cos(a) * back], yaw: a, height: up, pitch }
    scene.focal = (high - low) / (lift - sink)
    scene.level = 270 - high + scene.focal * lift
  }

  return {
    helm: false, whole: false, turn: 0, look,   // turn: how far the sea has turned to blood, 0 to 1 (turning.js)
    blood: !!blood,
    restart() { trail = []; yaw = null; close = 0 },
    gentle: false,   // for somebody who gets seasick: the swell stays small in the picture, and the sailing is the same
    draw({ boat: b, course, weather = null, clock, dt, still = false, ghost = null, insetTop = 0, insetBottom = 0, insetLeft = 0 }) {
      scene.aboard = this.helm
      sits += (clamp(-b.boom / 12, -1, 1) - sits) * Math.min(1, dt * 1.6)   // whoever steers changes sides when the boat tacks
      const side = Math.abs(b.boom) > 2 ? -Math.sign(b.boom) : Math.sign(seat) || 1; seat = trail.length ? seat + clamp(side - seat, -dt * 1.5, dt * 1.5) : side
      const slot = berthOf(course), shore = slot ? course.marks : course.spot
      if (shoreOf !== shore) { shoreOf = shore; scene.land = course.spot ? landMesh(course.spot, course.green, slot) : null }
      const turned = turning(at = this.turn), red = turned.sky, sky = turned.night ? EMBER : course.sky ?? null; if (skyOf !== sky) { light(sky); under = { lowCover: scene.sim.lowCover, haze: scene.sim.haze } }
      breathe(weather, clock, dt, still, at > 0)
      if (seaOf !== course || eased !== this.gentle) {
        seaOf = course; eased = this.gentle
        const far = course.sea?.swell, sea = far && eased ? { ...course.sea, swell: { ...far, H: far.H * CALM, parts: far.parts.map((m) => ({ ...m, a: m.a * CALM })) } } : course.sea
        Object.assign(scene, seaScene(sea, course.wind.speed), { sea, knots: course.wind.speed })
      }
      tick = clock
      const last = trail.at(-1)
      if (last && Math.hypot(b.x - last.x, b.z - last.z) > 12) trail = []   // put back for another try
      if (!last || clock > last.t) trail.push({ t: clock, x: b.x, z: b.z, h: b.h, v: Math.max(0, b.v) * KN * PACE })
      while (trail.length > 2 && trail[1].t < clock - 15) trail.shift()

      const [wide, tall] = size(), aspect = wide / Math.max(1, tall)
      yaw = yaw === null ? b.h : norm(yaw + norm(b.h - yaw) * Math.min(1, dt * 1.6))
      const back = aspect < 1 ? 22 : 19, a = yaw * rad
      // Coming alongside you look down on the boat and the dock from higher up, so the gap between them is what you see.
      const near = course.berth && b.next === course.marks.length - 1 ? clamp((48 - Math.hypot(course.berth.x - b.x, course.berth.z - b.z)) / 28, 0, 1) : 0
      close += (near - close) * Math.min(1, dt * 1.1); const k = close * close * (3 - 2 * close), mix = (p, q) => p + (q - p) * k, behind = mix(back, 13), low = 3.4 * clamp((heightOf(scene.sea ?? { H: 0 }) - 0.7) / 2, 0, 1), above = mix((aspect < 1 ? 8.2 : 7) - low, 17)   // in a big sea you look at it from lower down, so a crest can hide the horizon
      scene.camera = { pos: [b.x - Math.sin(a) * behind, b.z - Math.cos(a) * behind], yaw: a, height: above, pitch: mix((aspect < 1 ? -0.16 : -0.09) + low / behind, -0.82) }
      if (look.yaw || look.pitch) around(b, course, a, behind, above, scene.camera.pitch, dt); else reach = 1
      scene.focal = focal * clamp(aspect * 0.95, 0.72, 0.92)
      // The boat goes in the middle of the water you can see, and shrinks to fit it.
      const h = Math.max(1, tall), free = clamp((h - insetTop - insetBottom) / h, 0.2, 1)
      scene.level = 270 - clamp(270 * (insetBottom - insetTop) / h, -60, 190)
      scene.focal *= clamp(free / 0.62, 0.62, 1)
      if (this.whole && !this.helm) fromShore(b, h, insetTop, insetBottom)
      if (blood) scene.camera.height += swellAt(scene.sea?.swell, b.x, b.z, clock)   // whoever follows the boat rides the same swell
      if (insetLeft) scene.camera.yaw -= Math.atan(270 * insetLeft / h / scene.focal)   // the menu stands on the left, so the boat goes right
      if (this.helm) fromHelm(b, aspect, (insetBottom - insetTop) / h)
      scene.turned = turned; scene.blood = red; scene.dim = turned.dim * (1 - 0.3 * air.storm); scene.bled = red < 1 ? Math.min(1e6, turned.front) : 0; scene.shine = turned.night ? turned.moon : 1; scene.glint = shine * scene.shine
      scene.bodyColor = BLUE.map((v, i) => v + (RED[i] - v) * red)
      scene.heel = b.heel ?? 0
      scene.rig = { ...rigOf(b, clock), moor: slot && moored(b, slot), torch: +turned.night, sits: this.helm ? sits : seat }
      scene.marks = (course.quiet ? [] : course.marks).map((m, i) => ({ x: m.show?.[0] ?? m.x, z: m.show?.[1] ?? m.z, lit: i === b.next, off: m.show === false || Array.isArray(m.show) || unseen(course, b, i) })).filter((m, i) => i >= b.next && !m.off)
      scene.others = (b.others ?? []).map((o) => ({ ...o, side: norm(-o.h) >= 0 ? -1 : 1 }))
      if (ghost?.dare) scene.others.push({ x: ghost.x, z: ghost.z, h: ghost.h, kind: 'sloop', live: true, side: norm(-ghost.h) >= 0 ? -1 : 1 })
      lamps(scene, b, course, fps === 30 && (falls > 0 || share < 0.45), clock, () => ocean.float?.(clock, scene) ?? { own: ocean.pose(), marks: [], others: [] }, still)   // in the other view the buoys and the other boats lie flat
      const height = Math.max(2, Math.round(share * sharp())), width = Math.max(2, Math.round(height * aspect))
      const up = Math.min(sharp(), height * 2.2) / height
      ocean.render(clock, scene, { width, height, picture: up > 1.08 ? [Math.round(width * up), Math.round(height * up)] : null })
    },
    /* Time a few frames at two sizes, waiting for each to be really finished. From that comes the sharpest
       picture this device can hold at 60 frames a second, or at a steady 30 if 60 would leave it soft. */
    async tune(view, screen) {
      full = screen
      const rest = () => new Promise((r) => setTimeout(r, 0)), one = new Uint8Array(4), { gl } = ocean
      const done = ocean.finish ?? (() => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one))
      const time = async (s) => {
        share = inside(s); this.draw({ ...view(), dt: 0.02 }); await rest(); this.draw({ ...view(), dt: 0.02 })
        const took = []
        for (let i = 0; i < 4; i++) {
          await done()
          const t = performance.now()
          this.draw({ ...view(), dt: 0.02 })
          await done()
          took.push(performance.now() - t); await rest()
        }
        return took.sort((a, b) => a - b)[1]
      }
      let low, high
      try { low = await time(0.34); high = await time(0.62) } finally { full = null }
      const slope = Math.max(0.5, (high - low) / (0.62 ** 2 - 0.34 ** 2)), flat = Math.max(0, low - slope * 0.34 ** 2)
      const holds = (ms) => Math.sqrt(Math.max(0, ms - flat) / slope)
      // The new view has to be smooth and sharp enough here. If it isn't, the other one gets its turn.
      if (blood && !blood.any && holds(PACES[60]) < 0.5) throw Error(`too slow here, ${Math.round(flat + slope * 0.25)} ms for a picture that may take ${PACES[60]}`)
      fps = holds(PACES[60]) >= 0.5 ? 60 : 30
      share = Math.min(0.85, holds(PACES[fps]))
      if (kept?.share) share = clamp(share, kept.share * 0.85, kept.share * 1.25)   // last time was a longer test than this one
      best = share = inside(share); asked = saves = false
      tuned = { low, high }; this.settle(); full = screen; note('measured'); full = null
    },
    // Is it time for the next frame? Called at every beat of the screen.
    due: (now, most = 60) => beat.tick(now, Math.min(fps, most)),
    // Frames right after a change say nothing about how fast this is.
    settle(n = 40) { skip = n; frames = spent = 0; beat.rests() },
    // Watch the time between frames. Step down when they come late, and climb back after a calm spell.
    // False when even the smallest picture is too much.
    pace(ms) {
      if (ms > 400) { this.settle(); return true }   // back from another app
      if (skip > 0) { skip--; return true }
      spent += ms; frames++
      if (frames < fps) return true   // a second at a time
      mean = spent / frames; frames = spent = 0
      const rests = beat.rests()
      if (asked) {
        // It just went down to 30. A screen with beats to spare could take more, so this phone couldn't keep up. One without them asks for
        // 30 itself, as an iPhone does to save power, and gets 60 again once it takes them.
        if (rests < 8) saves = true
        else if (saves) { fps = 60; asked = saves = false; bad = 0; note('60 again'); this.settle(); return true }
        else { asked = false; weary = true }
      }
      if (mean > Math.max(1000 / fps, beat.step(fps)) * 1.3) {
        calm = 0
        if (++bad < 2) return true
        bad = 0
        if (fps === 60) { fps = 30; asked = true; saves = false; note('30 steady frames'); this.settle(); return true }
        if (share <= LEAST * 1.01) return mean < 110
        share = inside(share * 0.85); falls++; weary = true; note('too slow'); this.settle()
        return true
      }
      bad = 0
      if (++calm === 30) keep({ share, fps })
      if (calm > 25 && share < best * 0.99 && falls < 3) { share = Math.min(best, inside(share / 0.85)); calm = 0; note('sharper again'); this.settle() }
      return true
    },
    // Why nothing can be seen, or ''. Ask right after drawing.
    blank() {
      const { gl } = ocean, css = getComputedStyle(canvas)
      if (gl?.isContextLost()) return 'the phone took the drawing memory back'
      if (!canvas.clientWidth || !canvas.clientHeight || css.visibility !== 'visible') return 'the picture has no room on the page'
      if (at > 0.1) return ''   // that night is nearly black, and means it
      if (ocean.blank) return ocean.blank()
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, row = new Uint8Array(w * 4)
      for (const at of [0.25, 0.5, 0.75]) {
        gl.readPixels(0, Math.floor(h * at), w, 1, gl.RGBA, gl.UNSIGNED_BYTE, row)
        for (let i = 0; i < row.length; i += 4) if (row[i] + row[i + 1] + row[i + 2] > 24) return ''
      }
      return 'the picture came out black'
    },
    set lines(n) { share = n / sharp() },
    /** Where a point over the water stands on the picture, in points from the top left, and how large a metre is there. Null when it's behind you. */
    spot(x, z, up) {
      const [w, h] = size(), { pos: [cx, cz], yaw: a, pitch: p, height } = scene.camera, dx = x - cx, dz = z - cz, unit = h / 540
      const side = dx * Math.cos(a) - dz * Math.sin(a), on = dx * Math.sin(a) + dz * Math.cos(a), high = up + (blood ? swellAt(scene.sea?.swell, x, z, tick) : 0) - height, far = on * Math.cos(p) + high * Math.sin(p)
      if (far < 1) return null
      const k = scene.focal / far; return { x: w / 2 + side * k * unit, y: h / 2 - ((high * Math.cos(p) - on * Math.sin(p)) * k + 270 - scene.level) * unit, metre: k * unit }
    },
    /** Had it to step down while you sailed? For the Blood view that's a reason to try the other one, unless you picked it. */
    get weary() { return weary && !!blood && !blood.any },
    stats: () => ({ wide: Math.round(share * sharp() * size()[0] / Math.max(1, size()[1])), lines: Math.round(share * sharp()), screen: Math.round(sharp()), fps, mean, tuned, steps }),
    dispose() { ocean.dispose() },
  }
}
