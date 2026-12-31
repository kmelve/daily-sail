// A picture of the Blood view without a browser, on Dawn, the WebGPU that Chrome uses. Needs `webgpu` and `@napi-rs/canvas` from PW
// (a folder where they are installed), and a Vulkan driver: mesa's lavapipe draws it slowly on the processor.
// node blood-picture.mjs out.png  env: PW, W H (the screen) SHARE (how fine), and KN FROM SECS HELM HOUR (after noon in the Bay) LESSON WHOLE LEFT TOP BOT LOOK (yaw,pitch) BLOOD as in 3d-picture.mjs
import fs from 'node:fs'; import { createRequire } from 'node:module'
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
  return { prepare: async () => {}, pose: sea.pose, dispose: sea.dispose, render(t, scene, { width, height, picture }) {
    const [w, h] = picture ?? [width, height]
    if (E.BLOOD) scene.blood = +E.BLOOD
    if (last?.width !== w || last?.height !== h) last = device.createTexture({ size: [w, h], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC })
    const encoder = device.createCommandEncoder(), at = performance.now()
    sea.draw(encoder, last.createView(), t, scene, { width, height }); spent += performance.now() - at; drawn++
    device.queue.submit([encoder.finish()])
  } }
}
const S = await g('sim.js'), D = await g('deck.js'), C = await g('conditions.js'), L = await g('lessons.js'), P = await g('geo.js')
const d = await D.createDeck({ clientWidth: CW, clientHeight: CH }, { small: E.SMALL !== '0', blood }); d.helm = !!E.HELM; d.whole = !!E.WHOLE
if (E.LOOK) [d.look.yaw, d.look.pitch] = E.LOOK.split(',').map(Number)
const kn = +(E.KN || 11), from = +(E.FROM || 247), secs = +(E.SECS || 8)
const c = E.LESSON ? L.makeLesson(E.LESSON, P.spotFor) : C.makeReal({ t: Date.UTC(2026, 11, 28, 20) + (+(E.HOUR || 0)) * 36e5, kn, gust: kn, from }, '2026-12-28')
if (E.HOUR) c.sky = (await g('sky.js')).skyFor(Date.UTC(2026, 11, 28, 20) + +E.HOUR * 36e5, { lat: 37.9, lon: -122.36 }, from)
const b = S.newBoat(c), a = S.autopilot(); let clock = 100
const view = { insetTop: +(E.TOP || 160), insetBottom: +(E.BOT || 210), insetLeft: +(E.LEFT || 0) }
const n = Math.round(secs * 30), tail = Math.min(n, 90)
for (let i = 0; i < n; i++) {
  S.step(b, c, a(b, c, 1 / 30), 1 / 30); clock += 1 / 30
  if (i >= n - tail) { const end = i === n - 1; d.lines = end ? CH * devicePixelRatio * share : 60; d.draw({ boat: b, course: c, clock, dt: 1 / 30, ...view }); if (i % 10 === 0) await device.queue.onSubmittedWorkDone() }
}
const w = last.width, h = last.height, row = Math.ceil(w * 4 / 256) * 256, copy = device.createBuffer({ size: row * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }), encoder = device.createCommandEncoder()
encoder.copyTextureToBuffer({ texture: last }, { buffer: copy, bytesPerRow: row }, [w, h]); device.queue.submit([encoder.finish()])
await copy.mapAsync(GPUMapMode.READ)
const px = new Uint8Array(copy.getMappedRange()), o = createCanvas(w, h), x = o.getContext('2d'), im = x.createImageData(w, h)
for (let y = 0; y < h; y++) im.data.set(px.subarray(y * row, y * row + w * 4), y * w * 4)
x.putImageData(im, 0, 0); fs.writeFileSync(process.argv[2], o.toBuffer('image/png'))
console.log(process.argv[2], w, h, 'processor ms a picture', (spent / drawn).toFixed(2), 'errors', errors.length)
process.exit(errors.length ? 1 : 0)
