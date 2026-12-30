// Two phones that race each other on a preview, side by side. They're two different browsers as far as the app can tell: each has an
// address of its own, so a sign-in, a store and a line of its own. ?b= is the second address of the same preview.
//   /two?b=https://…&go=1        go=1 starts the race by itself, and then does what plan says
//   plan=cut:20:10,gone:45:12    at 20 s Bo has no signal for 10 s, at 45 s Bo's app is closed for 12 s, pause:70:6 taps Pause for 6 s
const q = new URLSearchParams(location.search), out = document.getElementById('out'), box = document.getElementById('w'), from = Date.now()
const at = { ada: location.origin, bo: q.get('b') ?? location.origin }, frames = {}, last = {}, trail = { ada: [], bo: [] }, off = { fresh: [], cut: [] }
const say = (t) => { out.textContent += `\n${((Date.now() - from) / 1000).toFixed(1)} ${t}`; out.scrollTop = 1e9 }
const put = (who) => { frames[who]?.remove(); const f = document.createElement('iframe'); f.src = `${at[who]}/?check=robot&as=${who}&skill=${q.get(who) ?? (who === 'bo' ? 0.97 : 1)}${last[who]?.crew ? '' : `#join=PREVIEW-${who.toUpperCase()}`}`; f.style.order = who === 'ada' ? 0 : 1; box.append(f); frames[who] = f }
const tell = (who, what, id) => frames[who]?.contentWindow?.postMessage({ do: what, id }, '*')
const seen = {}, once = (who, key, v) => { if (v && seen[who + key] !== v) { seen[who + key] = v; say(`${who} ${key}: ${v}`) } }
addEventListener('message', (e) => {
  const m = e.data, who = m?.robot; if (!who || !(who in frames) || e.source !== frames[who].contentWindow) return
  last[who] = m; const other = who === 'ada' ? 'bo' : 'ada'
  for (const k of ['state', 'crew', 'start', 'say', 'note', 'result', 'versus']) once(who, k, m[k])
  if (m.line) once(who, 'line', m.line.replace(/\d+ boat/, 'N boat')); if (m.flash) once(who, 'word', m.flash)
  if (m.t > 0 && m.state === 'race') {
    trail[who].push([m.at, m.x, m.z]); if (trail[who].length > 60) trail[who].shift()
    const p = trail[other].findLast((p) => p[0] <= m.at), n = trail[other].find((p) => p[0] > m.at) ?? p
    if (p && m.sees && m.at - p[0] < 400) (m.sees.faint || m.sees.waits ? off.cut : off.fresh).push(Math.hypot((p[1] + n[1]) / 2 - m.sees.x, (p[2] + n[2]) / 2 - m.sees.z))
  }
})
const num = (a) => a.length ? `${a.length} looks, half within ${[...a].sort((x, y) => x - y)[a.length >> 1].toFixed(1)} m, 95% within ${[...a].sort((x, y) => x - y)[Math.floor(a.length * 0.95)].toFixed(1)} m` : 'none'
const wait = async (ok, most = 60) => { for (let i = 0; i < most * 10; i++) { if (ok()) return true; await new Promise((r) => setTimeout(r, 100)) } say('WAITED TOO LONG'); return false }
const acts = { cut: (w) => { tell(w, 'cut'); return () => tell(w, 'back') }, gone: (w) => { frames[w].remove(); return () => { put(w) } }, pause: (w) => { tell(w, 'press', 'pause'); return () => tell(w, 'press', 'resume') }, quit: (w) => { tell(w, 'press', 'pause'); return () => tell(w, 'press', 'quit') } }
async function race() {
  await wait(() => last.ada?.crew && last.bo?.crew && last.ada.state === 'menu' && last.bo.state === 'menu'); tell('ada', 'race'); tell('bo', 'race')
  if (!(await wait(() => last.ada.here === 2 && last.bo.here === 2))) return
  tell('ada', 'press', 'start'); await new Promise((r) => setTimeout(r, 1500)); tell('bo', 'press', 'start')
  if (!(await wait(() => last.ada.t > 0 && last.bo.t > 0, 30))) return
  say(`BOTH ARE OFF. Their clocks differ by ${Math.round(((last.ada.t - last.bo.t) - (last.ada.at - last.bo.at) / 1000) * 1000)} ms`)
  for (const step of (q.get('plan') ?? '').split(',').filter(Boolean)) {
    const [what, t, long, w = 'bo'] = step.split(':'); await wait(() => last.ada.t >= +t || last.bo.t >= +t, 200); say(`NOW ${what} ${w} for ${long} s`)
    const undo = acts[what](w); await new Promise((r) => setTimeout(r, long * 1000)); say(`AND BACK`); undo()
    if (what === 'gone') { await wait(() => last[w].at > Date.now() - 500 && last[w].state === 'menu' && /Sail on/.test(last[w].start)); tell(w, 'press', 'start') }
  }
  await wait(() => last.ada.state !== 'race' && last.bo.state !== 'race', 400); await new Promise((r) => setTimeout(r, 2500))
  say(`HOME. ada: ${last.ada.result} ${last.ada.line} ${last.ada.versus ?? ''}\nbo: ${last.bo.result} ${last.bo.line} ${last.bo.versus ?? ''}`); say(`The other boat, as seen and as it was: ${num(off.fresh)}. While there was no news: ${num(off.cut)}`); say('done')
}
// ?try=1: only whether a live line opens from here at all, and what the browser says when it doesn't.
if (q.get('try')) {
  addEventListener('securitypolicyviolation', (e) => say(`refused by the page's own rules: ${e.violatedDirective} ${e.blockedURI}`))
  for (const [kind, from] of [['door', location.origin], ['door ', at.bo], ['plain ', at.bo], ['hib ', at.bo]]) {
    const t = Date.now(), ws = new WebSocket(from.replace(/^http/, 'ws') + '/api/race?kind=' + kind.trim())
    ws.onopen = () => say(`${kind}: open after ${Date.now() - t} ms`); ws.onclose = (e) => say(`${kind}: closed, ${e.code} ${e.reason}, after ${Date.now() - t} ms`); ws.onmessage = (e) => say(`${kind}: heard ${String(e.data).slice(0, 200)}`)
  }
  setTimeout(async () => { say(JSON.stringify(await (await fetch('/api/race?kind=seen')).json(), null, 1)); say('after 9 s') }, 9000)
  fetch('/api/race', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then(async (r) => say(`by request: ${r.status} ${(await r.text()).slice(0, 200)}`))
} else for (const who of ['ada', 'bo']) put(who)
for (const w of ['ada', 'bo']) for (const [name, run] of [[`${w}: Live race`, () => tell(w, 'race')], [`${w}: main button`, () => tell(w, 'press', last[w]?.state === 'done' ? 'again' : 'start')], [`${w}: no signal`, () => tell(w, 'cut')], [`${w}: signal`, () => tell(w, 'back')]]) { const b = document.createElement('button'); b.textContent = name; b.onclick = run; document.getElementById('keys').append(b, ' ') }
if (q.get('go')) race()
