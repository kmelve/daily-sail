// One "phone" with the built app in jsdom, against a running server. Its storage and cookie live in a file, so a new run is a reopened app.
//   node phone.mjs <server> <phone file> <step,step…>     steps: join:CODE did lines queue offline online remind:HOUR hour:HOUR test off reminder leave wait who:NAME (someone else picks up the phone)
import { createRequire } from 'node:module'; import fs from 'node:fs'
const need = createRequire((process.env.LAB ?? '/tmp/lab') + '/'), { JSDOM } = need('jsdom'), { createCanvas } = need('@napi-rs/canvas')
const [, , O, file, steps] = process.argv, WEB = process.env.WEB, kept = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { ls: {}, cookie: '' }
const dom = new JSDOM(fs.readFileSync(WEB + '/index.html', 'utf8').replace(/<script type="module"[^>]*><\/script>/g, ''), { url: O + '/' }), w = dom.window, def = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true })
for (const [k, v] of Object.entries(kept.ls)) w.localStorage.setItem(k, v)
let offline = false; const real = fetch, posted = [], swl = {}
// The phone's own push service: a subscription with a real key, and a permission that says yes unless PUSH=no.
const { createECDH, randomBytes } = await import('node:crypto'), b64 = (b) => b.toString('base64url')
const pushes = { getSubscription: async () => kept.sub ? { ...kept.sub, toJSON: () => kept.sub, unsubscribe: async () => { delete kept.sub; return true } } : null, subscribe: async (o) => { const e = createECDH('prime256v1'); kept.sub = { endpoint: 'https://web.push.apple.com/' + b64(randomBytes(12)), keys: { p256dh: b64(e.generateKeys()), auth: b64(randomBytes(16)) } }; return pushes.getSubscription() } }
const reg = { pushManager: pushes, getNotifications: async () => [], waiting: { postMessage: (m) => posted.push(m) }, addEventListener() {}, update: async () => {} }
def('window', w); for (const k of ['document', 'localStorage', 'MutationObserver']) def(k, w[k])
def('fetch', async (u, o = {}) => { if (offline) throw new TypeError('Load failed'); const r = await real(new URL(u, O), { ...o, headers: { ...o.headers, origin: O, cookie: kept.cookie } }); const c = r.headers.get('set-cookie'); if (c) kept.cookie = c.split(';')[0]; return r })
def('location', { reload() { console.log('RELOAD') }, hash: '', href: O + '/', origin: O }); def('confirm', () => true); def('scrollTo', () => {}); def('devicePixelRatio', 1); def('innerWidth', 390); def('innerHeight', 700); def('scrollY', 0)
def('getComputedStyle', () => ({ getPropertyValue: () => '#123456' })); def('matchMedia', (q) => ({ matches: q.includes('coarse'), addEventListener() {} })); def('requestAnimationFrame', () => 0); def('addEventListener', w.addEventListener.bind(w)); def('dispatchEvent', w.dispatchEvent.bind(w)); def('Event', w.Event)
def('navigator', { onLine: true, ...(process.env.SAFARI ? { standalone: false } : {}), serviceWorker: { ready: Promise.resolve(reg), controller: {}, addEventListener: (k, f) => (swl[k] = f), register: async () => reg } }); def('Option', w.Option); def('history', { replaceState() {} }); const permit = process.env.PUSH === 'no' ? 'denied' : 'granted'; def('Notification', { permission: kept.allowed ?? 'default', requestPermission: async () => (Notification.permission = kept.allowed = permit) }); w.Notification = Notification; w.PushManager = class {}; def('OffscreenCanvas', class { constructor(a, b) { return createCanvas(a, b) } })
w.HTMLCanvasElement.prototype.getContext = function (t) { return t === '2d' ? this._c ??= createCanvas(390, 700).getContext('2d') : null }
w.HTMLDialogElement.prototype.showModal = function () { this.open = true }; w.HTMLDialogElement.prototype.close = function () { this.open = false }
for (const [k, v] of [['clientWidth', 390], ['clientHeight', 700], ['offsetHeight', 300]]) Object.defineProperty(w.HTMLElement.prototype, k, { get: () => v })
w.Element.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 190, height: 100 }); w.Element.prototype.scrollIntoView = () => {}
const errs = []; w.addEventListener('error', (e) => errs.push(e.message)); process.on('unhandledRejection', (e) => errs.push('unhandled ' + (e?.stack ?? e)))
const $ = (i) => w.document.getElementById(i), tick = (ms) => new Promise((r) => setTimeout(r, ms)), ls = (k) => JSON.parse(w.localStorage.getItem('daily-sail-' + k) ?? 'null')
if (steps.startsWith('offline')) offline = true
await import(WEB + '/port.js'); await import(WEB + '/app.js'); await import(WEB + '/remind.js'); await tick(500)
for (const step of steps.split(',')) { const [k, v] = step.split(':')
  if (k === 'offline') offline = true; if (k === 'online') { offline = false; w.dispatchEvent(new w.Event('online')); await tick(400) }
  if (k === 'join') { $('crewCode').value = v; $('crew').onsubmit({ preventDefault() {} }); await tick(1200); console.log('say:', $('crewSay').textContent) }
  if (k === 'did') { const b = $('tick-' + (v ?? ls('who'))); b.click(); await tick(500) }
  if (k === 'more') { await $('crewMore').onclick(); await tick(50); kept.code = $('crewNew').querySelector('strong')?.textContent; console.log('new code:', $('crewNew').textContent.replace(kept.code, 'XXXX-XXXX')) }
  if (k === 'here') { console.log('Safari: install shown', !$('install').hidden, '| form hidden', $('crew').hidden); $('crewHere').onclick(); console.log('after tap: install shown', !$('install').hidden, '| form hidden', $('crew').hidden) }
  if (k === 'joinfrom') { $('crewCode').value = JSON.parse(fs.readFileSync(v)).code; $('crew').onsubmit({ preventDefault() {} }); await tick(1200); console.log('say:', $('crewSay').textContent) }
  if (k === 'who') { $('change').onclick(); $('who-' + v).onchange(); await tick(50) }
  if (k === 'out') { kept.cookie = ''; w.dispatchEvent(new w.Event('online')); await tick(500) }   // the phone forgot who it is
  if (k === 'remind') { $('remindHour').value = v; await $('remindOn').onclick(); await tick(50) }
  if (k === 'hour') { $('remindHour').value = v; $('remindHour').onchange(); await tick(300) }
  if (k === 'test') { await $('remindTest').onclick(); await tick(50) }
  if (k === 'off') { await $('remindOff').onclick(); await tick(100) }
  if (['remind', 'hour', 'test', 'off', 'reminder'].includes(k)) console.log('reminder:', $('remindIs').textContent, '|', $('remindWhy').textContent, '|', $('remindSay').textContent, '| on the phone:', !!kept.sub)
  if (k === 'leave') { await $('crewLeave').onclick(); await tick(100) }
  if (k === 'lines') console.log('crew:', ls('crew'), '| who:', ls('who'), '| log:', (ls('log') ?? []).map((x) => x[0]).sort().join(' '), '| form hidden', $('crew').hidden, '|', $('saving').textContent)
  if (k === 'queue') console.log('waiting:', (ls('queue') ?? []).map((x) => x[0]).join(' ') || 'nothing')
  if (k === 'swap') console.log('told the new version:', posted.join() || 'nothing')
  if (k === 'wait') await tick(+v || 500)
}
console.log('errors', JSON.stringify(errs)); kept.ls = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); kept.ls[k] = w.localStorage.getItem(k) }
fs.writeFileSync(file, JSON.stringify(kept)); process.exit(0)
