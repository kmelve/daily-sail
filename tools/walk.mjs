// Walks through the whole app in a real Chrome, at every size on the list, and fails when a word or a button is cut
// off, covered or can't be pressed, when a screen doesn't say that something is loading, failed or
// empty, or when real but unkind data breaks it. GitHub runs it on every pull request. What it looks for: game/walk.js,
// bench/states.js and bench/worst.js.
//   pnpm web && node tools/walk.mjs              CHROME=/path/to/chrome if it isn't called google-chrome
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const SIZES = '320x548,360x640,375x667,390x844,402x812,440x956,568x320,667x375,852x393,820x1180,1180x820,1280x800,1920x1080', PORT = 3617, TALK = 9333, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const ROUNDS = [['every size', `s=${SIZES}`], ['larger text', 's=360x640,390x844,667x375,820x1180,1280x800&text=1.3'], ['stale, failed, empty and loading', 'states=1'], ['the least kind data that’s still real', 'worst=1']]
const server = spawn(process.execPath, [fileURLToPath(new URL('../scripts/files.mjs', import.meta.url))], { env: { ...process.env, PORT, BENCH: '1' }, stdio: 'inherit' })
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', `--remote-debugging-port=${TALK}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'walk-'))}`, '--window-size=1600,1400', '--no-first-run', '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4', '--disable-background-timer-throttling', 'about:blank'], { stdio: 'ignore' })
let failed = 0
try {
  let tab; for (let i = 0; i < 60 && !tab; i++) { await wait(500); tab = await fetch(`http://127.0.0.1:${TALK}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null) }
  if (!tab) throw new Error('Chrome didn’t start.')
  const ws = new WebSocket(tab.webSocketDebuggerUrl), waiting = new Map(); let n = 0
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
  ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m.result); waiting.delete(m.id) }
  const ask = (method, params = {}) => new Promise((r) => { waiting.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })) })
  const read = async (js) => (await ask('Runtime.evaluate', { expression: js, returnByValue: true })).result?.value
  for (const [name, query] of ROUNDS) {
    await ask('Page.navigate', { url: `http://localhost:${PORT}/bench.html?${query}${query.startsWith('s=') ? '&walk=1&app=1&n=20&scale=.2' : ''}` })
    let text = ''; for (let i = 0; i < 600 && !/\ndone$/.test(text); i++) { await wait(1000); text = await read(`document.getElementById('out')?.textContent ?? ''`) ?? '' }
    console.log(`\n${name}\n${text}`)
    const sizes = query.startsWith('s=') ? query.match(/s=([^&]+)/)[1].split(',').length : 1, walked = [...text.matchAll(/ (\d+) failures$/gm)].map((m) => +m[1])
    if (!/\ndone$/.test(text) || walked.length !== sizes || walked.some(Boolean) || /error|stopped/.test(text)) {
      failed++
      const shot = await ask('Page.captureScreenshot'); if (shot?.data) writeFileSync(join(process.env.RUNNER_TEMP ?? tmpdir(), `walk-${failed}.png`), Buffer.from(shot.data, 'base64'))
    }
  }
} finally { chrome.kill(); server.kill() }
console.log(failed ? '\nSomething is cut off, covered or broken. See above.' : '\nNothing cut off, covered or out of reach.')
process.exit(failed ? 1 : 0)
