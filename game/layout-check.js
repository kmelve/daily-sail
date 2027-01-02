// Measures the real boxes of the sailing screen and fails when two overlap or text is cut off.
// Runs inside the page, in one go, so nothing of it is ever painted. Only a real browser gives a true answer.
//   const { failures } = window.layoutCheck()          every state at the window's current size
const PANELS = ['bar', 'task', 'mini', 'dial', 'gauges', 'bayMap', 'loose', 'runs', 'note', 'means', 'coach', 'tiller', 'sheet', 'which', 'call', 'act', 'flash']
const TEXT = ['leg', 'clock', 'speed', 'how2', 'taskText', 'note', 'means', 'coach', 'helmName', 'helmHint', 'callWord', 'callWhy', 'actWord', 'actWhy', 'whichMain', 'whichJib', 'view', 'look', 'pause']
const LONG = {
  task: 'Man overboard! Shout, throw something that floats, and come back to stop beside them, under 1 knot.',
  coach: 'Too close to the wind. Bear away until the sail stops flapping, then hold it there.',
  note: 'The 3D view stopped, so you’re back on the chart.',
  error: 'The 3D view didn’t start: this phone’s browser has no WebGL 2. You’re back on the chart.',
}
export function states() {
  const out = []
  for (const view of ['chart', 'water']) for (const [name, shows, first, task, act, gauges] of [
    ['first lesson, tiller only', '', true, true], ['first lesson with the mainsheet', 'sheet', true, true], ['first lesson with Ready about?', 'call sheet', true, true],
    ['lesson with the jib', 'call sheet jib', false, true, ['Leave the jib', 'Keep it cleated in the tack']], ['daily course', 'call sheet', false, false], ['live race', 'call sheet', false, true],
    ['today’s real wind', 'call sheet reef', false, false, ['Reefed', 'Make the mainsail smaller']],
    ['lesson with two sheets', 'call sheet both', false, true], ['lesson with two sheets and the instruments', 'call sheet both', false, true, , true], ['daily course with the instruments', 'call sheet', false, false, , true], ['daily course, both sails', 'call sheet both', false, false], ['today’s real wind, both sails', 'call sheet reef both', false, false, ['Reefed', 'Make the mainsail smaller']],
  ]) for (const words of ['none', 'coach', 'note', 'both', 'error']) for (const call of ['', 'asked', 'ready', 'warn']) {
    if (call && (!shows.includes('call') || words === 'none' || words === 'error')) continue
    out.push({ name: `${name}, ${view}, ${words}${call ? ', ' + call : ''}`, view, shows, first, task, act, gauges, words, call })
  }
  return out
}
const clipped = (el) => { for (; el && el.id !== 'stage'; el = el.parentElement) if (getComputedStyle(el).clipPath !== 'none') return true; return false }   // words for screen readers only
const seen = (el) => { if (!el || el.checkVisibility?.() === false) return null; const s = getComputedStyle(el), r = el.getBoundingClientRect(); return s.display === 'none' || s.visibility === 'hidden' || !r.width || !r.height || clipped(el) ? null : r }
export function look(where = '') {
  const bad = [], $ = (id) => document.getElementById(id), stage = $('stage').getBoundingClientRect()
  const words = (el) => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect() }
  const box = Object.fromEntries(PANELS.map((id) => { const r = seen($(id)); return [id, r && id === 'flash' ? words($(id)) : r] }).filter(([, r]) => r))
  // Sideways the task stands in the bar, between the facts and the buttons.
  if (box.task && box.bar && box.task.top >= box.bar.top - 1 && box.task.bottom <= box.bar.bottom + 1) { box.facts = seen($('facts')); box.tools = seen($('tools')); delete box.bar }
  const ids = Object.keys(box)
  for (const [i, a] of ids.entries()) {
    const p = box[a]
    if (p.left < stage.left - 1 || p.top < stage.top - 1 || p.right > stage.right + 1 || p.bottom > stage.bottom + 1) bad.push(`${where}: ${a} runs off the screen`)
    for (const b of ids.slice(i + 1)) {
      const q = box[b], x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top)
      if (a === 'mini' && b === 'bayMap' && p.left >= q.left - 1 && p.top >= q.top - 1) continue   // and the open map from the small one
      if (a === 'dial' && b === 'gauges' && p.right <= q.right + 1 && p.top >= q.top - 1) continue   // the open instruments hang from the dial
      if (x > 1 && y > 1) bad.push(`${where}: ${a} covers ${b} by ${Math.round(x)} × ${Math.round(y)}`)
    }
  }
  const f = seen($('facts')), t = seen($('tools'))
  if (f && t && f.right > t.left + 1) bad.push(`${where}: the facts run into the buttons`)
  for (const id of TEXT) {
    const el = $(id), r = seen(el); if (!r || !el.textContent.trim() || id === 'pause') continue
    const w = words(el)
    const holder = el.closest('#facts, #task, #tiller, #call, #act, #note, #coach, button'), h = holder.getBoundingClientRect()
    if (w.left < h.left - 1 || w.right > h.right + 1 || w.top < h.top - 1 || w.bottom > h.bottom + 1) bad.push(`${where}: “${el.textContent.slice(0, 24)}” is cut off`)
  }
  for (const el of document.querySelectorAll('#readings dt, #readings dd')) { const r = seen(el); if (!r) continue; const w = words(el); if (w.right > r.right + 1) bad.push(`${where}: “${el.textContent.trim()}” is cut off by ${Math.round(w.right - r.right)}`) }
  for (const b of document.querySelectorAll('#dial, #tools button, #acts button, #which, #mini')) { const r = seen(b); if (r && (r.width < 44 || r.height < 44)) bad.push(`${where}: ${b.id} is smaller than a thumb, ${Math.round(r.width)} × ${Math.round(r.height)}`) }
  bad.push(...crooked(where, box))
  return bad
}
/* Lining up. Upright, every panel starts at the bar's left edge or ends at its right edge or beside the mainsheet.
   On a tablet held upright the task, the tip and the controls share one column. On a wide screen the controls stand in the lower corners. Sideways the tip and the buttons share a center. */
const is = (q) => matchMedia(q).matches
function crooked(where, box) {
  const bad = [], $ = (id) => document.getElementById(id), same = (what, a, b) => { if (Math.abs(a - b) > 1) bad.push(`${where}: ${what} is off by ${Math.round(Math.abs(a - b))}`) }
  const bar = seen($('bar')), tip = box.note ?? box.coach, { tiller, sheet, task, mini, dial, call, act } = box
  if (!bar || !tiller) return bad
  const acts = [call, act].filter(Boolean), mid = (r) => (r.left + r.right) / 2, L = bar.left, R = bar.right, S = sheet ? sheet.left - 10 : R
  if (mini) same('the small map’s left edge', mini.left, L)
  if (dial) same('the wind dial’s right edge', dial.right, sheet && is('(max-height: 560px) and (min-aspect-ratio: 1/1)') ? S : R)
  if (is('(max-height: 560px) and (min-aspect-ratio: 1/1)')) {
    same('the tiller’s left edge', tiller.left, L)
    if (sheet) same('the mainsheet’s right edge', sheet.right, R)
    if (tip && acts.length) same('the tip and the buttons’ shared center', mid(tip), (Math.min(...acts.map((r) => r.left)) + Math.max(...acts.map((r) => r.right))) / 2)
    return bad
  }
  // With room for it, the controls stand in the lower corners, and what you read shares one center.
  if (is('(min-width: 1000px)')) {
    same('the tiller’s left edge', tiller.left, L)
    if (sheet) same('the mainsheet’s right edge', sheet.right, R)
    if (acts.length) same('the buttons’ right edge', acts.at(-1).right, S)
    for (const r of [sheet, ...acts]) if (r) same('the feet of the controls', r.bottom, tiller.bottom)
    if (tip && task) same('the task and the tip’s shared center', mid(tip), mid(task))
    return bad
  }
  const wide = is('(min-width: 720px)'), from = wide ? tiller.left : L, to = wide ? Math.max(tiller.right, sheet?.right ?? 0, ...acts.map((r) => r.right)) : R, beside = sheet ? sheet.left - 10 : to
  same('the tiller’s left edge', tiller.left, from)
  if (sheet) same('the mainsheet’s right edge', sheet.right, to)
  if (task) { same('the task’s left edge', task.left, from); same('the task’s right edge', task.right, to) }
  if (tip) { same('the tip’s left edge', tip.left, from); if (Math.abs(tip.right - to) > 1) same('the tip’s right edge', tip.right, beside) }
  // The two lines stand side by side, as high as each other, and fill the place between the tiller and the mainsheet.
  if (acts.length) { const a = acts[0], z = acts.at(-1); if (Math.abs(a.left - from) > 1) same('the buttons’ left edge', a.left, tiller.right + 10); if (Math.abs(z.right - to) > 1) same('the buttons’ right edge', z.right, beside) }
  if (acts.length > 1) { same('the two buttons’ tops', call.top, act.top); same('the two buttons’ feet', call.bottom, act.bottom); same('the gap between the buttons', act.left - call.right, 8) }
  return bad
}
/* A sheet or a full-screen view: nothing cut off, nothing hidden that you can't scroll to, one left edge. */
function whole(where, sheet) {
  const bad = [], out = sheet.getBoundingClientRect(), css = getComputedStyle(sheet), scrolls = /auto|scroll/.test(css.overflowY)
  const pad = out.left + parseFloat(css.paddingLeft) + parseFloat(css.borderLeftWidth), room = out.right - parseFloat(css.paddingRight) - parseFloat(css.borderRightWidth)
  if (sheet.scrollWidth > sheet.clientWidth + 1) bad.push(`${where}: wider than the screen by ${sheet.scrollWidth - sheet.clientWidth}`)
  if (!scrolls && sheet.scrollHeight > sheet.clientHeight + 1) bad.push(`${where}: ${sheet.scrollHeight - sheet.clientHeight} is cut off at the bottom`)
  for (const el of sheet.querySelectorAll('button, input:not([type=radio]):not([type=checkbox]), select, summary, p, h1, h2, h3, dd, canvas, svg')) {
    const r = seen(el); if (!r || el.closest('svg') !== (el.tagName === 'svg' ? el : null)) continue
    const name = el.id || el.textContent.trim().slice(0, 24) || el.tagName
    if (r.left < pad - 1 || r.right > room + 1) bad.push(`${where}: “${name}” sticks out sideways`)
    if (!scrolls && r.bottom > out.bottom + 1) bad.push(`${where}: “${name}” is cut off`)
    if (/^(BUTTON|SUMMARY|SELECT)$/.test(el.tagName) && !el.closest('#needs') && r.height < 43) bad.push(`${where}: “${name}” is lower than a thumb`)
  }
  const stage = sheet.closest('#stage')?.getBoundingClientRect()
  if (stage && (out.bottom > stage.bottom + 1 || out.top < stage.top - 1)) bad.push(`${where}: runs off the stage`)
  return bad
}
/* The ropes must have the colors of ropes. A canvas that can't read a color paints black. */
export function rope(canvas) {
  const g = canvas.getContext('2d'), { data } = g.getImageData(0, 0, canvas.width, canvas.height), seen = { rope: 0, black: 0, all: 0 }
  for (let i = 0; i < data.length; i += 16) if (data[i + 3] > 200) { seen.all++; const [r, g2, b] = [data[i], data[i + 1], data[i + 2]]; if (r + g2 + b < 24) seen.black++; else if ((r > 165 && g2 > 148 && b > 100) || (b > 150 && g2 > 125 && b > r + 25)) seen.rope++ }
  return seen
}
export function layoutCheck() {
  const $ = (id) => document.getElementById(id), stage = $('stage'), failures = [], list = states()
  const keep = { ...stage.dataset }, texts = [...TEXT, 'flash'].filter((id) => id !== 'pause').map((id) => [$(id), $(id).textContent])
  const kept = ['menu', 'paused', 'done', 'hello', 'ready', 'real', 'next', 'again'].map((id) => [$(id), $(id).hidden]), said = ['result', 'line', 'next'].map((id) => [$(id), $(id).textContent])
  const kept2 = [...document.querySelectorAll('#readings dt, #readings b, #readings small')].map((el) => [el, el.textContent]), LONGEST = [['Wind you feel', '28 kn', '179°'], ['True wind', '28 kn', '179°'], ['Water, ground', '10.1, 12.8', 'kn'], ['Heading', '358°', ''], ['Heel', '45°', ''], ['Next mark', '358°', '12.4 km']]
  const was = { gauges: $('gauges').hidden, hidden: $('task').hidden, on: $('call').dataset.on, gone: $('coach').className, flash: $('flash').className, y: scrollY }
  try {
    for (const s of list) {
      Object.assign(stage.dataset, { state: 'race', view: s.view, shows: s.shows })
      if (s.first) stage.dataset.first = ''; else delete stage.dataset.first
      const say = { leg: s.task ? 'Step 4 of 4' : 'Mark 3 of 3', clock: '12:40 behind', speed: '10.1 kn', how2: 'close-hauled', view: '3D view', flash: 'New record', taskText: LONG.task,
        coach: s.words === 'coach' || s.words === 'both' ? LONG.coach : '', note: s.words === 'note' || s.words === 'both' ? LONG.note : s.words === 'error' ? LONG.error : '',
        ...(s.act ? { actWord: s.act[0], actWhy: s.act[1] } : {}) }
      for (const [id, text] of Object.entries(say)) $(id).textContent = text
      // The picture itself has to be there, as large as the stage.
      const art = $(s.view === 'water' ? 'sea' : 'chart'), room = seen(art), all = stage.getBoundingClientRect()
      if (!room || room.width < all.width - 1 || room.height < all.height - 1) failures.push(`${s.name}: no picture`)
      $('gauges').hidden = !s.gauges; if (s.gauges) for (const [i, div] of [...$('readings').children].entries()) [...div.querySelectorAll('dt, b, small')].forEach((el, j) => { el.textContent = LONGEST[i][j] })
      $('task').hidden = !s.task; $('coach').classList.remove('gone'); $('flash').classList.add('on')
      if (s.call) $('call').dataset.on = s.call; else delete $('call').dataset.on
      failures.push(...look(s.name))
    }
    delete stage.dataset.first
    for (const state of ['paused', 'done', 'menu', 'menu, Realistic']) {
      stage.dataset.state = state.split(',')[0]
      for (const id of ['menu', 'paused', 'done']) $(id).hidden = id !== stage.dataset.state
      if (state === 'done') { $('result').textContent = 'You made it round'; $('line').textContent = '4:12, against 3:40 to beat.'; $('next').hidden = $('again').hidden = false; $('next').textContent = 'Next: trim on every point of sail' }
      if (state === 'menu, Realistic') { $('hello').hidden = true; $('ready').hidden = $('real').hidden = false }
      const sheet = [...stage.querySelectorAll('.sheet')].map(seen).find(Boolean), tools = seen($('tools')), note = seen($('note'))
      for (const [what, r] of [['buttons', tools], ['note', note]]) if (sheet && r && sheet.top < r.bottom - 1 && sheet.right > r.left + 1 && sheet.left < r.right - 1) failures.push(`${state}: the sheet covers the ${what}`)
      // Everything that can be opened, open.
      const el = [...stage.querySelectorAll('.sheet')].find(seen); if (!el) continue
      failures.push(...whole(state, el))
      const shut = [...el.querySelectorAll('details:not([open]), #hand[hidden], #onChart[hidden]')].filter((d) => seen(d.parentElement))
      for (const d of shut) if (d.tagName === 'DETAILS') d.open = true; else d.hidden = false
      failures.push(...whole(state + ', all open', el))
      for (const d of shut) if (d.tagName === 'DETAILS') d.open = false; else d.hidden = true
    }
  } finally {
    for (const k of Object.keys(stage.dataset)) if (!(k in keep)) delete stage.dataset[k]
    Object.assign(stage.dataset, keep)
    for (const [el, text] of [...texts, ...said]) el.textContent = text
    for (const [el, hidden] of kept) el.hidden = hidden
    $('task').hidden = was.hidden; $('coach').className = was.gone; $('flash').className = was.flash
    $('gauges').hidden = was.gauges; for (const [el, text] of kept2) el.textContent = text
    if (was.on) $('call').dataset.on = was.on; else delete $('call').dataset.on
    if (scrollY !== was.y) scrollTo(0, was.y)
  }
  // The small games and the lesson book too, when asked: ?check=all
  return { size: `${innerWidth} x ${innerHeight}`, states: list.length + 4, failures: [...new Set(failures)] }
}
/* Every small game and the lesson book, one after the other. They have to be painted, so this one takes a few seconds. */
export async function viewCheck(open) {
  const bad = [], box = document.getElementById('play'), rest = () => new Promise((done) => setTimeout(done, 120)), ropes = []
  for (const [name, go] of open) {
    for (const d of document.querySelectorAll('dialog[open]')) d.close()
    go(); await rest()
    const view = document.querySelector('dialog[open]')
    if (!view) { bad.push(`${name}: didn’t open`); continue }
    bad.push(...whole(name, view))
    if (name.startsWith('tie') && !view.querySelector('canvas.knot')) bad.push(`${name}: no rope`)
    for (const c of view.querySelectorAll('canvas.knot')) { const r = rope(c); ropes.push({ name, ...r }); if (r.all < 200 || r.black > r.all * 0.02 || r.rope < Math.max(60, r.all * 0.04)) bad.push(`${name}: the rope has the wrong color`) }
    const head = view.querySelector('header').getBoundingClientRect(), first = view.querySelector('header h2, header p, header span')?.getBoundingClientRect()
    if (head.right > innerWidth + 1 || (first && first.height && first.top < head.top - 1)) bad.push(`${name}: the header doesn’t fit`)
  }
  for (const d of document.querySelectorAll('dialog[open]')) d.close()
  return { ropes, failures: [...new Set(bad)] }
}
if (typeof window !== 'undefined') window.layoutCheck = layoutCheck
