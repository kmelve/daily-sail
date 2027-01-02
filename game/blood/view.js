// The Blood view: the same boat, wind and course as the view on nalu.js, drawn on a sea written in Blood (blood/ in the repository)
// with SGL's WebGPU driver. It answers to the same calls as nalu's ocean, so deck.js can use either. Loaded only where WebGPU is.
import { webGPU } from './sgl-gpu.js'
import { capeDory } from '../nalu/dory.js'
import { sailsFor, otherSloop, swimmer, markBuoy } from '../nalu/sails.js'
import { SHAPES } from '../nalu/fleet.js'
import { sailor } from './sailor.js'
import { FLEET } from '../fleet.js'
const rad = Math.PI / 180
const FORMATS = { rgba8unorm: 1, bgra8unorm: 3 }
// Which mesh is which.
const M = { hull: 0, sails: 1, land: 2, lit: 3, buoy: 4, sloop: 5, racer: 7, person: 9, motor: 10, fishing: 11, tug: 12, ferry: 13, ship: 14, tanker: 15, liner: 16, coaster: 17, pilot: 18, rescue: 19, patrol: 20, cutter: 21, warship: 22 }   // there's room for 24 (blood/view.blood)
const half = (kind) => FLEET[kind] ? FLEET[kind].long * 0.38 : 0.6   // metres from the middle to where the waves lift each end
const THINGS = 48, SPARKS = 460, PARAMS = 52

// Eleven numbers a point: where, which way it faces, its paint, and how thick a wire is. Wires come last, because they are see-through.
function packed({ verts, radii, indices }) {
  const points = new Float32Array(radii.length * 11)
  for (let i = 0, a = 0, b = 0; i < radii.length; i++) { for (let k = 0; k < 10; k++) points[b++] = verts[a++]; points[b++] = radii[i] }
  if (!indices) return { points }
  const solid = [], thin = []
  for (let i = 0; i < indices.length; i += 3) (radii[indices[i]] > 0 ? thin : solid).push(indices[i], indices[i + 1], indices[i + 2])
  return { points, order: new Uint32Array([...solid, ...thin]) }
}

/** The sea on a WebGPU device, without a page. code: the bytes of sea.wasm. looks: the text of sea.wgsl. */
export async function createSea(device, { code, looks, format, few = false }) {
  let wasm = null
  const bridge = webGPU(() => wasm.memory, new Map([['sea', [looks]]])), { env } = bridge
  const { instance } = await WebAssembly.instantiate(code, { env: {
    ...env,
    sea_floats: (queue, buffer, at, n) => env.sgl_write(queue, buffer, at, n * 4),
    sea_words: (queue, buffer, at, n) => env.sgl_write(queue, buffer, at, n * 4),
  } })
  wasm = instance.exports; wasm.__wasm_call_ctors?.()
  const room = (n) => { const at = wasm.blood_alloc(n * 4, 16) >>> 0; if (!at) throw Error('No room for the sea'); return at }
  const floats = (at, n) => new Float32Array(wasm.memory.buffer, at, n)   // looked up each time, because the memory can move when it grows
  const gpu = bridge.hold(device), queue = bridge.hold(device.queue)
  const view = await bridge.compilePipelines(() => wasm.sea_open(gpu, queue, FORMATS[format], few ? 1 : 0))
  if (!view) throw Error('The sea didn’t start')
  wasm.sea_furnish(view)
  const at = { params: room(PARAMS), things: room(THINGS * 6), lamps: room(64), sparks: room(SPARKS * 12), pose: room(4), afloat: room(THINGS * 4), lies: room(THINGS * 3) }
  function mesh(slot, { points, order = new Uint32Array() }) {
    const p = room(Math.max(1, points.length)); floats(p, points.length).set(points)
    const o = room(Math.max(1, order.length)); new Uint32Array(wasm.memory.buffer, o, order.length).set(order)
    wasm.sea_mesh(view, slot, p, points.length, o, order.length)
    wasm.blood_free(p, Math.max(1, points.length) * 4); wasm.blood_free(o, Math.max(1, order.length) * 4)
  }
  mesh(M.hull, packed(capeDory({ sails: false, canopy: false })))
  mesh(M.lit, packed(markBuoy(true))); mesh(M.buoy, packed(markBuoy(false)))
  const extra = {   // made the first time one comes along
    [M.sloop]: () => otherSloop(-1), [M.sloop + 1]: () => otherSloop(1), [M.racer]: () => otherSloop(-1, true), [M.racer + 1]: () => otherSloop(1, true),
    [M.person]: swimmer, ...Object.fromEntries(Object.entries(SHAPES).map(([kind, make]) => [M[kind], make])),
  }
  let land = null, sails = 0, was = null, ready = null   // ready: seconds since the last picture, once the sea has been moved on for the next one
  const pose = [0, 0, 0, 0]
  function blow({ sea, knots = 10 }) { wasm.sea_wind(view, Math.max(0.02, sea?.H ?? 0.3), Math.max(1.2, sea?.L ?? 6), knots, sea?.caps ?? 0) }
  // The swell has come this far by now: the same four waves for the boat, the buoys and the picture.
  const swell = ({ sea }, t) => Array.from({ length: 4 }, (_, i) => { const m = sea?.swell?.parts[i]; return m ? [m.kx, m.kz, m.a, (m.p - m.w * t) % (2 * Math.PI)] : [0, 0, 0, 0] }).flat()
  const since = (t) => ready ??= was === null ? 0.016 : Math.min(0.1, Math.max(0, t - was))
  return {
    /** How everything lies on the waves in the picture that comes next: { own, marks, others }, each [metres up, bow up, over to starboard]. For the lights, which hang on all of them. */
    float(t, scene) {
      blow(scene)
      const [x, z, way, v] = scene.voyageAt(t), p = floats(at.params, PARAMS), marks = scene.marks ?? [], others = scene.others ?? []
      const all = [...marks.map((m) => [m.x, m.z, 0, 1]), ...others.map((o) => [o.x, o.z, o.h * rad, half(o.kind)])].slice(0, THINGS)
      p[0] = since(t); p.set([x, z, way, (scene.heel ?? 0) * rad, v, scene.aboard ? 1 : 0, 1], 17); p.set(swell(scene, t), 36)
      floats(at.afloat, all.length * 4).set(all.flat())
      wasm.sea_float(view, t, at.params, PARAMS, at.afloat, all.length * 4, at.lies, all.length * 3); wasm.sea_pose(view, at.pose, 4)
      const lies = floats(at.lies, all.length * 3), one = (i) => i < all.length ? [...lies.subarray(i * 3, i * 3 + 3)] : [0, 0, 0]
      pose.splice(0, 3, ...floats(at.pose, 3))
      return { own: pose.slice(0, 3), marks: marks.map((_, i) => one(i)), others: others.map((_, i) => one(marks.length + i)) }
    },
    /** Records one picture into encoder, onto page (a view of a texture). size: how fine to draw the sea; the page may be larger. */
    draw(encoder, page, t, scene, { width, height, crisp = 0.25 }) {
      const { camera, sim, rig, air = {} } = scene, [x, z, way, v] = scene.voyageAt(t), put = []
      const thing = (slot, x, z, way, kind, half = 1) => {
        if (extra[slot]) { mesh(slot, packed(extra[slot]())); delete extra[slot] }
        if (put.length < THINGS * 6) put.push(slot, x, z, way, kind, half)
      }
      const cloth = sailsFor({ ...rig, fine: true }); sailor(cloth, { ...rig, heel: scene.heel, aboard: scene.aboard })
      const cut = packed(cloth); if (cut.points.length === sails) delete cut.order; else sails = cut.points.length
      mesh(M.sails, cut)
      if (land !== (scene.land ?? null)) { land = scene.land ?? null; mesh(M.land, land ? packed(land) : { points: new Float32Array() }) }
      thing(M.hull, x, z, way, 2); thing(M.sails, x, z, way, 2)
      if (land) thing(M.land, 0, 0, 0, 0)
      for (const m of scene.marks ?? []) thing(m.lit ? M.lit : M.buoy, m.x, m.z, 0, 1)
      // The nearest first, in case there are ever more than there's room for.
      const near = (o) => Math.hypot(o.x - x, o.z - z)
      for (const o of [...scene.others ?? []].sort((a, b) => near(a) - near(b))) thing(o.kind === 'sloop' ? (o.live ? M.racer : M.sloop) + (o.side > 0 ? 1 : 0) : M[o.kind] ?? M.person, o.x, o.z, o.h * rad, 1, half(o.kind))
      blow(scene)

      const az = (sim.sunAzimuth - (scene.simHeading ?? 0)) * rad, el = sim.sunElevation * rad, night = sim.exposure < -6 ? 1 : 0
      const dt = since(t); was = t; ready = null
      floats(at.params, PARAMS).set([
        dt, width, height, camera.pos[0], camera.height, camera.pos[1], camera.yaw, camera.pitch, scene.focal, scene.level,
        Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el), sim.lowCover ?? 0.5,
        // The night's light is the day's, as many stops weaker as nalu's view has it.
        night ? 2.6 * 2 ** (sim.exposure + 4.2) : 1, night, sim.haze ?? 0.1,
        x, z, way, (scene.heel ?? 0) * rad, v, scene.aboard ? 1 : 0, 1, scene.blood ?? 0, crisp, scene.lampCount ?? 0, night && !scene.glint ? 0 : scene.shine ?? 1, scene.bled ?? 0, scene.dim ?? 1,
        air.veil ?? 0, air.murk ?? 0, air.rain ?? 0, air.snow ?? 0, air.flash ?? 0, air.flashAt ?? 0, ...swell(scene, t),
      ])
      floats(at.things, put.length).set(put)
      const lit = scene.lampCount ?? 0, many = Math.min(SPARKS, scene.sparks?.count ?? 0)
      if (lit) {
        const to = floats(at.lamps, 64), where = scene['lampAt[0]'], hue = scene['lampLight[0]']
        for (let i = 0; i < lit; i++) { to.set(where.subarray(i * 4, i * 4 + 4), i * 8); to.set(hue.subarray(i * 3, i * 3 + 3), i * 8 + 4) }
      }
      if (many) floats(at.sparks, many * 12).set(scene.sparks.data.subarray(0, many * 12))
      const e = bridge.hold(encoder), p = bridge.hold(page)
      wasm.sea_draw(view, e, p, t, at.params, PARAMS, at.things, put.length, at.lamps, lit * 8, at.sparks, many * 12)
      bridge.release(e); bridge.release(p)
      wasm.sea_pose(view, at.pose, 4); pose.splice(0, 3, ...floats(at.pose, 3))
    },
    pose: () => pose,
    dispose() { wasm.sea_close(view) },
  }
}

/** The same on a canvas, for deck.js. Throws when WebGPU isn't there or won't start, and from render when it has stopped. */
export async function createOcean(canvas, { few = false, any = false } = {}) {
  const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' })
  // Without a graphics chip the processor would have to draw it all. Only for trying it out.
  if (!adapter || adapter.info?.isFallbackAdapter && !any) throw Error('No WebGPU here')
  const file = async (name) => { const r = await fetch(new URL(name, import.meta.url)); if (!r.ok) throw Error(`${name} didn’t load`); return r }
  const [device, code, looks] = await Promise.all([adapter.requestDevice(), file('./sea.wasm').then((r) => r.arrayBuffer()), file('./sea.wgsl').then((r) => r.text())])
  let dead = ''
  device.lost.then((e) => { dead ||= `WebGPU stopped (${e.reason})` })
  device.addEventListener('uncapturederror', (e) => { dead ||= String(e.error?.message ?? 'WebGPU error').slice(0, 200) })
  const wants = navigator.gpu.getPreferredCanvasFormat(), format = FORMATS[wants] ? wants : 'bgra8unorm'
  let sea
  try { sea = await createSea(device, { code, looks, format, few }) } catch (e) { device.destroy(); throw e }
  const page = canvas.getContext('webgpu')
  if (!page) { device.destroy(); throw Error('No WebGPU here') }
  page.configure({ device, format, alphaMode: 'opaque', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC })
  let shown = null
  return {
    prepare: async () => {},
    render(t, scene, { width, height, picture = null, crisp }) {
      if (dead) throw Error(dead)
      const [w, h] = picture ?? [width, height]
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      const encoder = device.createCommandEncoder(); shown = page.getCurrentTexture()
      sea.draw(encoder, shown.createView(), t, scene, { width, height, crisp })
      device.queue.submit([encoder.finish()])
    },
    pose: sea.pose, float: sea.float,
    finish: () => device.queue.onSubmittedWorkDone(),
    // Looks at three lines of the picture. The answer comes a moment later, so a black picture stops the next one.
    blank() {
      if (dead || !shown) return dead
      const w = shown.width, row = Math.ceil(w * 4 / 256) * 256, copy = device.createBuffer({ size: row * 3, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), encoder = device.createCommandEncoder();
      [0.25, 0.5, 0.75].forEach((at, i) => encoder.copyTextureToBuffer({ texture: shown, origin: [0, Math.floor(shown.height * at)] }, { buffer: copy, offset: row * i, bytesPerRow: row }, [w, 1]))
      device.queue.submit([encoder.finish()])
      copy.mapAsync(GPUMapMode.READ).then(() => {
        const d = new Uint8Array(copy.getMappedRange()); let seen = false, low = 255, high = 0
        for (let i = 0; i < 3; i++) for (let x = 0; x < w * 4; x += 4) { const v = (d[row * i + x] + d[row * i + x + 1] + d[row * i + x + 2]) / 3; if (v > 8) seen = true; low = Math.min(low, v); high = Math.max(high, v) }
        copy.destroy(); if (!seen) dead ||= 'the picture came out black'; else if (high - low < 6) dead ||= 'the picture came out all one color'
      }).catch(() => {})
      return ''
    },
    dispose() { try { sea.dispose() } finally { dead ||= 'closed'; page.unconfigure(); device.destroy() } },
  }
}
