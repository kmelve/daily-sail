// Two phones race each other on this computer, each in a Chrome of its own, against the real server. A robot sails both. It says what
// each of them saw, so you can tell if they agree.      PREVIEW=yes pnpm build && node tools/race.mjs ram:15:bo
// The plan, one word a step: ram:15:bo (from 15 s on Bo steers at Ada until they touch), lie:10:ada (Ada lets the sheet out and waits for it), cut:15:bo:8 (Bo has no signal for 8 s)
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve } from '../scripts/serve.mjs'
const PORT = 3719, O = `http://localhost:${PORT}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), MOST = +(process.env.MOST ?? 60)
const until = async (what, look, n = 160) => { for (let i = 0; i < n; i++) { const got = await look().catch(() => null); if (got) return got; await wait(250) } throw new Error('Never happened: ' + what) }
const app = serve(PORT, { PREVIEW: 'yes', NEW_CREWS: 'open' }), up = [], from = Date.now()
const say = (who, what) => console.log(`${((Date.now() - from) / 1000).toFixed(1)} ${who}: ${what}`)
try {
  await until('the server starts', () => fetch(O + '/api/me').then((r) => r.ok))
  const phones = {}
  for (const [i, who] of ['ada', 'bo'].entries()) {
    const talk = 9340 + i; up.push(spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', `--remote-debugging-port=${talk}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'race-'))}`, '--window-size=402,874', '--no-first-run', '--disable-background-timer-throttling', 'about:blank'], { stdio: 'ignore' }))
    const tab = await until('Chrome starts', () => fetch(`http://127.0.0.1:${talk}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')))
    const ws = new WebSocket(tab.webSocketDebuggerUrl), waiting = new Map(), seen = {}; let n = 0; await new Promise((ok) => { ws.onopen = ok })
    ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); waiting.delete(m.id) }
    const ask = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })) })
    // What the robot tells the page around it lands in the page itself here.
    await ask('Page.addScriptToEvaluateOnNewDocument', { source: 'addEventListener("message", (e) => { if (e.data?.robot) window.told = e.data })' }); await ask('Page.enable')
    await ask('Page.navigate', { url: `${O}/?check=robot&as=${who}&skill=${i ? 0.96 : 1}#join=PREVIEW-${who.toUpperCase()}` })
    phones[who] = { told: async () => (await ask('Runtime.evaluate', { expression: 'window.told', returnByValue: true })).result?.value, tell: (what, id) => ask('Runtime.evaluate', { expression: `postMessage(${JSON.stringify({ do: what, id })}, '*')` }), seen }
  }
  const { ada, bo } = phones, both = (ok) => async () => (await Promise.all([ada.told(), bo.told()])).every((m) => m && ok(m))
  await until('both in the crew', both((m) => m.crew && m.state === 'menu')); ada.tell('race'); bo.tell('race'); await until('both at the start', both((m) => m.here === 2)); ada.tell('press', 'start'); await wait(400); bo.tell('press', 'start'); await until('they start', both((m) => m.t > 0))
  const plan = process.argv.slice(2).map((s) => s.split(':')).map(([what, at, who, long]) => ({ what, at: +at, who, long: +long }))
  for (let t = 0; t < MOST;) {
    for (const [who, p] of Object.entries(phones)) {
      const m = await p.told(); t = Math.max(t, m.t ?? 0); if (m.state === 'done') t = 1e9
      for (const k of ['flash', 'note', 'line', 'owes', 'result', 'versus']) if (m[k] !== undefined && m[k] !== '' && p.seen[k] !== m[k]) { if (!(k === 'line' && /lengths|Side/.test(m[k]))) say(who, `${m.t?.toFixed(1) ?? ''} ${k}: ${m[k]}`); p.seen[k] = m[k] }
      if (process.env.NEAR && m.sees && m.t > (p.next ?? 0)) { p.next = m.t + 1; say(who, `${m.t.toFixed(1)} the other boat ${Math.hypot(m.x - m.sees.x, m.z - m.sees.z).toFixed(1)} m away, own ${m.x.toFixed()},${m.z.toFixed()}`) }
    }
    for (const s of plan) { if (!s.on && t >= s.at) { s.on = true; say(s.who, 'NOW ' + s.what); phones[s.who].tell(s.what) } if (s.on && s.long && !s.off && t >= s.at + s.long) { s.off = true; say(s.who, 'and back'); phones[s.who].tell('back') } }
    await wait(150)
  }
} finally { for (const p of up) p.kill(); app.stop() }
process.exit(0)
