// Opens the page in a real Chrome the way a preview and the live site get it, and sees that the game has filled it. Then a newer version
// goes up, and a phone that has pressed Start sailing gets it, while one that sails is left alone. GitHub runs it on every pull request.
//   node tools/opens.mjs              CHROME=/path/to/chrome if it isn't called google-chrome. It builds web/ and dist/ itself, last as the live site has them.
import { execFileSync, spawn } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HEADERS } from '../scripts/headers.mjs'
const at = (p) => fileURLToPath(new URL(p, import.meta.url)), PORT = 3817, TALK = 9434, O = `http://localhost:${PORT}/`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm' }
const build = (preview) => execFileSync(process.execPath, [at('../scripts/build.mjs')], { env: { ...process.env, PREVIEW: preview ? 'yes' : '', WORKERS_CI_BRANCH: '' } })
let version = 0, slow = false   // a newer one is the same files under another name. slow: a machine where the page and its worker take seconds to start
// On a slow machine the worker goes on when the page has come that far, not after a while: a page that opens while its worker starts up would wait for it.
const gate = () => { let open; const opened = new Promise((ok) => (open = ok)); return { opened, open } }, again = gate(), filled = gate(); let pages = 0
const server = createServer(async (q, a) => {
  const path = new URL(q.url, O).pathname; if (slow && path === '/newer.js' && q.headers['sec-fetch-dest'] === 'script') await wait(2500)
  if (slow && q.headers['sec-fetch-dest'] === 'document' && ++pages === 2) a.on('finish', again.open)
  if (path === '/hold/again' || path === '/hold/filled') { await (path === '/hold/again' ? again : filled).opened; a.writeHead(204); return a.end() }
  try { let d = readFileSync(join(at('../dist'), path === '/' ? 'index.html' : path)); if (path === '/sw.js' && version) d = String(d).replace(/daily-sail-[0-9a-f]+/, `daily-sail-newer-${version}`); if (path === '/sw.js' && slow) d = String(d).replace('e.waitUntil((async () => {', `e.waitUntil((async () => { await fetch('/hold/again')`).replace('e.waitUntil(caches.keys()', `e.waitUntil(fetch('/hold/filled').then(() => caches.keys())`); a.writeHead(200, { ...HEADERS, 'content-type': TYPE[extname(path) || '.html'] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); a.end(d) } catch { a.writeHead(404); a.end() }
}).listen(PORT)
// Without 3D, since a machine without a graphics chip takes seconds for each picture of it. The walk looks at that.
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', `--remote-debugging-port=${TALK}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'opens-'))}`, '--window-size=402,874', '--no-first-run', '--disable-3d-apis', 'about:blank'], { stdio: 'ignore' })
const until = async (what, look, tries = 120) => { for (let i = 0; i < tries; i++) { const got = await look().catch(() => null); if (got) return got; await wait(250) } throw new Error('Never happened: ' + what) }
const threw = []; let bad = null
try {
  const { webSocketDebuggerUrl } = await until('Chrome starts', () => fetch(`http://127.0.0.1:${TALK}/json/version`).then((r) => r.json()), 240)
  const ws = new WebSocket(webSocketDebuggerUrl), waiting = new Map(); let n = 0; await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') threw.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); waiting.get(m.id)?.(m.result); waiting.delete(m.id) }
  const ask = (method, params = {}, sessionId) => new Promise((ok) => { waiting.set(++n, ok); ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) })) })
  /** A phone that has never been here. */
  async function phone() {
    const { browserContextId } = await ask('Target.createBrowserContext'), { targetId } = await ask('Target.createTarget', { url: 'about:blank', browserContextId, width: 402, height: 874 }), { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true })
    const js = async (expression) => (await ask('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true }, sessionId))?.result?.value, go = () => ask('Page.navigate', { url: O }, sessionId)
    await ask('Runtime.enable', {}, sessionId); await ask('Page.enable', {}, sessionId); await go()
    await until(`the game fills the page${threw.length ? ', but ' + threw.join('\n') : ''}`, () => js(`document.querySelectorAll('#gameList li').length > 4 && !!document.querySelector('#ready h2')?.textContent && document.querySelectorAll('#lockerFlags button').length > 4`)).catch((e) => { throw new Error([e.message, ...threw].join('\n')) })
    return { js, go, close: () => ask('Target.disposeBrowserContext', { browserContextId }) }
  }
  for (const preview of [true, false]) { build(preview); const p = await phone(); await wait(1500); await p.close(); console.log(preview ? 'A preview opens.' : 'The live build opens.') }
  // Somebody new, whose page opens once more while the phone is still putting the app away, as after starting a crew. It must not open yet another time.
  slow = true; const fresh = await phone(); await until('the phone starts to keep it', () => fresh.js(`navigator.serviceWorker.getRegistration().then((r) => !!r)`)); await fresh.go()
  await until('it opens once more, before the phone has it', () => fresh.js(`document.querySelectorAll('#gameList li').length > 4 && !navigator.serviceWorker.controller && (window.same = true)`)); await wait(4000); filled.open(); await until('the phone has it', () => fresh.js(`!!navigator.serviceWorker.controller`)); await wait(6000)
  if (!await fresh.js('window.same === true')) throw new Error('A new visitor’s page opened again by itself.'); await fresh.close(); slow = false; console.log('A new visitor’s page stays as it is.')
  const ready = async (p) => { await until('the phone keeps it', () => p.js(`navigator.serviceWorker.ready.then(() => !!navigator.serviceWorker.controller)`)); await p.go(); await until('it opens from the phone', () => p.js(`document.querySelectorAll('#gameList li').length > 4`)); await p.js(`document.getElementById('begin').click()`); await wait(500)
    // Somebody new gets the look round the controls, and “Skip” leads to lesson 1 with the other ways to sail on one line.
    if (!await p.js(`document.getElementById('stage').hasAttribute('data-tour') && document.getElementById('stage').dataset.state === 'race'`)) throw new Error('Start sailing didn’t show somebody new the controls.')
    await p.js(`document.getElementById('skip').click(); document.getElementById('ways').open = true; document.querySelector('#modes :checked').focus()`); await wait(300) }
  const has = (p) => p.js(`caches.keys().then((all) => all.some((k) => k.includes('newer-${version}')) && !window.same)`)
  const one = await phone(), two = await phone(); await ready(one); await ready(two)
  if (!await one.js(`document.activeElement?.matches('#modes input')`)) throw new Error('The ways to sail can’t be picked from the keyboard.')
  await two.js(`document.getElementById('start').click()`); await until('the second one sails', () => two.js(`document.getElementById('stage').dataset.state === 'race'`))
  for (const p of [one, two]) await p.js('window.same = true'); version++
  await one.js(`document.getElementById('upNow').click()`); await two.js(`document.dispatchEvent(new Event('visibilitychange'))`)
  await until('the one ashore gets the newer version', () => has(one)); await wait(6000)
  if (!await two.js('window.same === true')) throw new Error('The one that sailed was opened again.')
  await two.js(`document.getElementById('pause').click(); document.getElementById('quit').click()`); await until('the other one gets it ashore', () => has(two)); console.log('A newer version comes to a phone ashore, and waits for one that sails.')
  if (threw.length) throw new Error(threw.join('\n'))
} catch (e) { bad = e } finally { chrome.kill(); server.close(); server.closeAllConnections() }
if (bad) { console.error(bad.message); process.exit(1) }
