// A picture of the Blood view without a browser, on Dawn, the WebGPU that Chrome uses. Needs `webgpu` and `@napi-rs/canvas` from PW
// (a folder where they are installed), and a Vulkan driver: mesa's lavapipe draws it slowly on the processor.
// node blood-picture.mjs out.png  env: PW, W H (the screen) SHARE (how fine), and KN FROM SECS HELM HOUR (after noon in the Bay) LESSON WHOLE LEFT TOP BOT LOOK (yaw,pitch) BLOOD as in 3d-picture.mjs.
// HARBOR=marina, ryc or getxo: one of the harbors in test/harbors, UNTIL=in, near or docked
import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { once } from 'node:events'; import { createRequire } from 'node:module'
const E = process.env, need = createRequire((E.PW ?? '/home/user/pw') + '/x.js'), load = (n) => import(need.resolve(n))
const { create, globals } = await load('webgpu'), { createCanvas } = await load('@napi-rs/canvas')
Object.assign(globalThis, globals)
const CW = +(E.CW || 402), CH = +(E.CH || 874), share = +(E.SHARE || 0.6)
globalThis.devicePixelRatio = +(E.DPR || 1.5)
const G = new URL('../game/', import.meta.url), g = (f) => import(new URL(f, G))
const { createSea } = await g('blood/view.js')
const gpu = globalThis.dawn = create([]), adapter = await gpu.requestAdapter(), device = await adapter.requestDevice(), errors = []
device.addEventListener('uncapturederror', (e) => { errors.push(e.error.message); if (errors.length < 4) console.error(e.error.message) })
const looks = fs.readFileSync(new URL('blood/sea.wgsl', G), 'utf8')
const info = await device.createShaderModule({ code: looks }).getCompilationInfo()
for (const m of info.messages) console.error(`${m.type} ${m.lineNum}:${m.linePos} ${m.message}`)
if (info.messages.some((m) => m.type === 'error')) process.exit(1)
let last = null, spent = 0, drawn = 0
const blood = async (_, { few }) => {
  const sea = await createSea(device, { code: fs.readFileSync(new URL('blood/sea.wasm', G)), looks, format: 'rgba8unorm', few })
  return { prepare: async () => {}, pose: sea.pose, float: sea.float, dispose: sea.dispose, render(t, scene, { width, height, picture }) {
    const [w, h] = picture ?? [width, height]
    if (last?.width !== w || last?.height !== h) last = device.createTexture({ size: [w, h], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC })
    const encoder = device.createCommandEncoder(), at = performance.now()
    sea.draw(encoder, last.createView(), t, scene, { width, height }); spent += performance.now() - at; drawn++
    device.queue.submit([encoder.finish()])
  } }
}
const S = await g('sim.js'), D = await g('deck.js'), C = await g('conditions.js'), L = await g('lessons.js'), P = await g('geo.js')
const d = await D.createDeck({ clientWidth: CW, clientHeight: CH }, { small: E.SMALL !== '0', blood }); d.helm = !!E.HELM; d.whole = !!E.WHOLE; d.turn = +(E.BLOOD || 0)
if (E.LOOK) [d.look.yaw, d.look.pitch] = E.LOOK.split(',').map(Number)
const kn = +(E.KN || 11), from = +(E.FROM || 247), secs = +(E.SECS || 8)
async function harbor(key) {
  const H = await g('harbor.js'), W = await g('world.js'), h = JSON.parse(fs.readFileSync(new URL(`../test/harbors/${key}.json`, import.meta.url))), f = new URL(`../shore/${W.pieceOf(h.lat, h.lon)}.bin`, import.meta.url)
  const port = H.openHarbor(h, fs.existsSync(f) ? new Uint8Array(fs.readFileSync(f)) : null, H.cleanHarbor(h.data)), far = key === 'getxo'
  const c = H.makeHarbor({ t: Date.UTC(2026, 11, 29, far ? 11 : 19), kn, gust: kn, from: +(E.FROM || (far ? 300 : 247)) }, '2026-12-29', { name: h.name, f: null, world: port }, port)
  c.blocked = (x, z) => P.blocked(c.spot, x, z); return c
}
const c = E.HARBOR ? await harbor(E.HARBOR) : E.LESSON ? L.makeLesson(E.LESSON, P.spotFor) : C.makeReal({ t: Date.UTC(2026, 11, 28, 20) + (+(E.HOUR || 0)) * 36e5, kn, gust: kn, from }, '2026-12-28')
if (E.QUIET) c.quiet = true   // no marks
if (E.SKY) { const [words, rain, miles] = E.SKY.split(','); c.weather = (await g('weather.js')).weatherOf({ words, rain: rain ? +rain : null, miles: miles ? +miles : null }) }   // SKY=Rain,80,3: the forecast's words, the chance and the miles you see
if (E.HOUR) c.sky = (await g('sky.js')).skyFor(Date.UTC(2026, 11, 28, 20) + +E.HOUR * 36e5, { lat: 37.9, lon: -122.36 }, from)
const b = S.newBoat(c), a = E.HARBOR ? await import('../bench/harbor-robot.js').then((m) => { const r = m.robot(c, S); return (b, c, dt) => r(b, dt) }) : S.autopilot(); let clock = 100
const view = { insetTop: +(E.TOP || 160), insetBottom: +(E.BOT || 210), insetLeft: +(E.LEFT || 0) }
// BOATS=kind,ahead,right,way;…: other boats, metres from yours and degrees off your own course. OWES=1: you owe a circle, OWES=them: they do
const fleet = (b) => (E.BOATS ?? '').split(';').filter(Boolean).map((s) => { const [kind, ...v] = s.split(','), [f, r, way = 0] = v.map(Number), a = b.h * Math.PI / 180; return { kind, x: b.x + Math.sin(a) * f + Math.cos(a) * r, z: b.z + Math.cos(a) * f - Math.sin(a) * r, h: S.norm(b.h + way), v: 0, owes: E.OWES === 'them' ? 300 : 0 } })
// RIVAL=ahead,right: a friend's blue boat, that many metres away
const rival = (b) => { const [f, r] = E.RIVAL.split(',').map(Number), a = b.h * Math.PI / 180; return { x: b.x + Math.sin(a) * f + Math.cos(a) * r, z: b.z + Math.cos(a) * f - Math.sin(a) * r, h: b.h + 3, dare: true } }
// SPOT=440,470,200: put her there, in the points of geo.js's chart, on that course over the ground, and leave her there
if (E.SPOT) { const [x, y, way] = E.SPOT.split(',').map(Number);[b.x, b.z] = c.spot.turn(P.at([x, y])); b.h = S.norm(way - c.spot.windFrom) }
if (E.HARBOR) {
  const there = () => b.done || E.UNTIL !== 'docked' && b.next >= (E.UNTIL === 'near' ? c.marks.length - 1 : Math.max(1, c.marks.length - 2)) && (E.UNTIL !== 'near' || Math.hypot(b.x - c.berth.x, b.z - c.berth.z) < 40)
  for (let i = 0; i < 30 * 900 && !there(); i++) { S.step(b, c, a(b, c, 1 / 30), 1 / 30); b.events.length = 0; clock += 1 / 30 }
}
const n = Math.round(secs * 30), tail = Math.min(n, 90)
for (let i = 0; i < n; i++) {
  if (b.done) S.settle(b, 1 / 30); else if (!E.SPOT) S.step(b, c, a(b, c, 1 / 30), 1 / 30)
  clock += 1 / 30
  if (E.BOATS) b.others = fleet(b); if (E.OWES === '1') b.owes = { sum: 0, at: 0 }
  if (i >= n - tail) { const end = i === n - 1; d.lines = end ? CH * devicePixelRatio * share : 60; d.draw({ boat: b, course: c, weather: c.weather, clock, dt: 1 / 30, ghost: E.RIVAL ? rival(b) : null, ...view }); if (i % 10 === 0) await device.queue.onSubmittedWorkDone() }
}
async function shot() {
  const w = last.width, h = last.height, row = Math.ceil(w * 4 / 256) * 256, copy = device.createBuffer({ size: row * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), encoder = device.createCommandEncoder()
  encoder.copyTextureToBuffer({ texture: last }, { buffer: copy, bytesPerRow: row }, [w, h]); device.queue.submit([encoder.finish()])
  await copy.mapAsync(GPUMapMode.READ)
  const px = new Uint8Array(copy.getMappedRange()), all = new Uint8ClampedArray(w * h * 4)
  for (let y = 0; y < h; y++) all.set(px.subarray(y * row, y * row + w * 4), y * w * 4)
  copy.destroy(); return all
}
const w = last.width, h = last.height
if (E.MOVIE) {
  // MOVIE=6 with out.mp4: about that many seconds, small, silent and in a circle. It goes round where she leans the same way twice, and the
  // end melts into the beginning, so nobody sees it start again. Needs ffmpeg.
  const long = Math.round(E.MOVIE * 30), melt = 18, all = long + 60 + melt, way = b.h, pics = [], small = []
  for (let i = 0; i < all; i++) {
    S.step(b, c, a(b, c, 1 / 30), 1 / 30); b.h = way; clock += 1 / 30; if (E.BOATS) b.others = fleet(b)   // one course, so the shore stays where it is
    d.lines = CH * devicePixelRatio * share; d.draw({ boat: b, course: c, weather: c.weather, clock, dt: 1 / 30, ghost: E.RIVAL ? rival(b) : null, ...view })
    const px = await shot(); pics.push(px)
    const s = []; for (let y = 0; y < h * 0.45; y += 3) for (let x = 0; x < w; x += 3) s.push(px[(y * w + x) * 4]); small.push(s)   // against the sky you see best how she leans
  }
  const off = (p, q) => { let sum = 0; for (let i = 0; i < p.length; i++) sum += Math.abs(p[i] - q[i]); return sum / p.length }
  let best = [Infinity]
  for (let from = 0; from <= 60; from += 2) for (let n = long; from + n + melt <= all; n += 2) { let sum = 0; for (let i = 0; i < melt; i += 3) sum += off(small[from + i], small[from + n + i]); if (sum < best[0]) best = [sum, from, n] }
  const [, from, count] = best
  const film = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', '30', '-i', '-', '-an', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.0', '-preset', 'veryslow', '-crf', E.CRF ?? '28',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', process.argv[2]], { stdio: ['pipe', 'inherit', 'inherit'] })
  const put = (px) => new Promise((ok) => film.stdin.write(Buffer.from(px.buffer), ok))
  for (let i = melt; i < count + melt; i++) {
    const px = pics[from + i].slice()
    if (i >= count) { const k = (i - count + 1) / (melt + 1), to = pics[from + i - count]; for (let j = 0; j < px.length; j++) px[j] += (to[j] - px[j]) * k }
    await put(px)
  }
  console.log('goes round after', count, 'pictures, from', from, 'off by', (best[0] / 6).toFixed(2))
  film.stdin.end(); await once(film, 'close')
} else {
  const o = createCanvas(w, h), x = o.getContext('2d'), im = x.createImageData(w, h); im.data.set(await shot())
  x.putImageData(im, 0, 0); fs.writeFileSync(process.argv[2], o.toBuffer('image/png'))
}
console.log(process.argv[2], w, h, 'processor ms a picture', (spent / drawn).toFixed(2), 'errors', errors.length)
process.exit(errors.length ? 1 : 0)
