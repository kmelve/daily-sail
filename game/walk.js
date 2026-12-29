// Goes through the whole game as a person would: opens every panel, answers every question wrongly and then rightly,
// and fails when a word or a button is cut off, covered, or can't be scrolled to and pressed.
// Opened with ?check=walk. app.js hands over what it needs in window.tour. Nothing is saved while it runs.
const $ = (id) => document.getElementById(id), rest = (ms = 0) => new Promise((r) => setTimeout(r, ms))
const rules = function* (list = [...document.styleSheets].flatMap((s) => [...s.cssRules])) { for (const r of list) { yield r; if (r.cssRules?.length) yield* rules([...r.cssRules]) } }
/* The rules for the app on the Home Screen, in an ordinary window. Without this they're never tested. */
export function installed(on) {
  for (const r of rules()) if (r.media && (r.was ?? r.media.mediaText).includes('display-mode')) { r.was ??= r.media.mediaText; r.media.mediaText = on ? r.was.replace(/\(\s*display-mode:\s*standalone\s*\)/g, '(min-width: 1px)') : r.was }
}
/* Larger text: every letter size in the style sheets, and nothing else. */
export function larger(k) {
  for (const r of rules()) if (r.style) {
    for (const p of ['font-size', '--t1', '--t2', '--t3']) {
      const v = r.style.getPropertyValue(p); if (!v || /^0(px)?$|em$|%$|inherit|var\(/.test(v)) continue
      r.style.setProperty(p, `calc((${v})*${k})`, r.style.getPropertyPriority(p))
    }
  }
}
const visible = (el) => el.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false
const nameOf = (el) => el.id ? '#' + el.id : el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : el.tagName.toLowerCase()
const words = (text) => `“${text.trim().replace(/\s+/g, ' ').slice(0, 40)}”`
const stuck = (el, root) => { for (; el && el !== root; el = el.parentElement) if (/sticky|fixed/.test(getComputedStyle(el).position)) return el; return null }
// Follows a box up through everything that could cut it off. A part that scrolls can bring it into view, so from there on the part counts.
function cutBy(box, el) {
  let r = { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
  for (let a = el; a && a !== document.documentElement; a = a.parentElement) {
    const s = getComputedStyle(a); if (s.display === 'contents' || s.display === 'inline') continue
    const q = a.getBoundingClientRect(), x = s.overflowX !== 'visible', y = s.overflowY !== 'visible'
    if (x && a !== document.body && (r.left < q.left - 1.5 || r.right > q.right + 1.5)) return a
    if (y && a !== document.body) {
      if (/auto|scroll/.test(s.overflowY)) { if (r.bottom - q.top + a.scrollTop > a.scrollHeight + 2 || r.top - q.top + a.scrollTop < -2) return a; r = { ...r, top: q.top, bottom: q.bottom } }
      else if (r.top < q.top - 1.5 || r.bottom > q.bottom + 1.5) return a
    }
    if (s.clipPath !== 'none') return a
    if (s.position === 'fixed') return r.left < -1.5 || r.right > innerWidth + 1.5 || r.top < -1.5 || r.bottom > innerHeight + 1.5 ? document.documentElement : null
  }
  return r.left < -1.5 || r.right > innerWidth + 1.5 || r.top + scrollY < -1.5 || r.bottom + scrollY > document.documentElement.scrollHeight + 1.5 ? document.documentElement : null
}
// What's left of a line once everything around it has cut it off. Two lines can only collide where both show.
function shows(r, el) {
  let q = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height }
  for (let a = el; a && a !== document.body; a = a.parentElement) {
    const s = getComputedStyle(a); if (s.overflowY === 'visible' && s.overflowX === 'visible') continue
    const b = a.getBoundingClientRect(); q = { ...q, left: Math.max(q.left, b.left), right: Math.min(q.right, b.right), top: Math.max(q.top, b.top), bottom: Math.min(q.bottom, b.bottom) }
  }
  return q
}
const PRESS = 'button, a[href], input, select, summary'
export function inspect(where, root) {
  const bad = [], lines = [], hidden = (el) => { for (; el && el !== root; el = el.parentElement) { const s = getComputedStyle(el); if (s.position === 'absolute' && s.clipPath !== 'none') return true } return false }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), spots = new Map()
  while (walker.nextNode()) {
    const node = walker.currentNode, el = node.parentElement
    if (!node.data.trim() || el.closest('svg, select, option, script, style') || !visible(el) || hidden(el) || !parseFloat(getComputedStyle(el).fontSize)) continue
    const range = document.createRange(); range.selectNodeContents(node)
    const rs = [...range.getClientRects()].filter((r) => r.width > 0.5); if (!rs.length) { bad.push(`${where}: ${words(node.data)} takes no room`); continue }
    const all = { left: Math.min(...rs.map((r) => r.left)), right: Math.max(...rs.map((r) => r.right)), top: Math.min(...rs.map((r) => r.top)), bottom: Math.max(...rs.map((r) => r.bottom)) }
    const by = cutBy(all, el); if (by) bad.push(`${where}: ${words(node.data)} is cut off by ${by === document.documentElement ? 'the screen' : nameOf(by)}`)
    const press = el.closest(PRESS); if (press) { const b = press.getBoundingClientRect(); if (all.left < b.left - 1 || all.right > b.right + 1 || all.top < b.top - 1 || all.bottom > b.bottom + 1) bad.push(`${where}: ${words(node.data)} runs out of its button`) }
    const pin = stuck(el, root)
    for (const r of rs) lines.push({ r: shows(r, el), el, text: node.data, pin })
    if (getComputedStyle(el).pointerEvents !== 'none' && !spots.has(press ?? el)) spots.set(press ?? el, [])
  }
  for (const [i, a] of lines.entries()) for (const b of lines.slice(i + 1)) {
    if (a.el === b.el || a.pin !== b.pin) continue
    if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 2 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > Math.min(a.r.height, b.r.height) * 0.4) bad.push(`${where}: ${words(a.text)} and ${words(b.text)} lie on top of each other`)
  }
  for (const el of root.querySelectorAll(PRESS)) if (visible(el) && !hidden(el) && getComputedStyle(el).opacity !== '0' && !spots.has(el) && getComputedStyle(el).pointerEvents !== 'none') spots.set(el, [])
  // Scroll to each one, as a thumb would, and see what's really under it.
  const fits = (hit, el) => hit && (hit === el || el.contains(hit) || (hit.contains(el) && !hit.matches('html, body, dialog, .sheet, #stage')) || (hit.closest('label') && hit.closest('label') === el.closest('label')))
  for (const el of spots.keys()) {
    el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
    const press = el.matches(PRESS), rs = [...el.getClientRects()].filter((r) => r.width > 1 && r.height > 1); if (!rs.length) { bad.push(`${where}: ${nameOf(el)} takes no room`); continue }
    const points = press ? [0.5, 0.12, 0.88].map((k) => [rs[0].left + rs[0].width * k, rs[0].top + rs[0].height / 2]) : [rs[0], rs.at(-1)].flatMap((r) => { const y = Math.min(r.height / 2, 12); return [[r.left + Math.min(8, r.width / 2), r.top + y], [r.left + Math.min(8, r.width / 2), r.bottom - y]] })
    for (const [x, y] of points) {
      if (!press && (y < 0 || y > innerHeight) && rs[0].height > innerHeight * 0.6) continue   // a long text shows a part at a time
      if (x < 0 || x > innerWidth || y < 0 || y > innerHeight) { bad.push(`${where}: ${words(el.textContent) || nameOf(el)} can’t be scrolled to`); break }
      let hit = document.elementFromPoint(x, y)
      // Under a part that stays put, like the main button? Then a person scrolls on until this line is in the open.
      if (!press && !fits(hit, el) && hit && stuck(hit, root)) {
        let box = el; while (box && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement
        const q = box?.getBoundingClientRect(), was = rs[0].top
        for (const k of box ? [0.35, 0.5] : []) { box.scrollTop += y + el.getClientRects()[0].top - was - (Math.max(0, q.top) + q.height * k); hit = document.elementFromPoint(x, y + el.getClientRects()[0].top - was); if (fits(hit, el)) break }
        el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
      }
      if (!fits(hit, el)) { bad.push(`${where}: ${words(el.textContent || nameOf(el))} is covered by ${hit ? nameOf(hit) : 'nothing that takes a press'}`); break }
    }
  }
  return bad
}
const pressIt = (el) => { for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse' })); el.click() }
export async function walk({ only = '', n = Infinity } = {}) {
  const t = window.tour, bad = new Set(), saw = { panels: 0, questions: 0, wrong: 0 }; let places = 0, from = performance.now()
  const stage = $('stage'), page = document.body, wants = (part) => !only || only.split(',').includes(part)
  const at = async (where, root = page) => { places++; for (const b of inspect(where, root)) bad.add(b); for (const b of t.keyCheck()) bad.add(`${where}: ${b}`); if (performance.now() - from > 60) { await rest(); from = performance.now() } }
  const openAll = async (where, root) => {   // one by one, then all together
    const list = [...root.querySelectorAll('details')].filter((d) => visible(d))
    for (const d of list) { d.open = true; saw.panels++; await at(`${where}, ${d.id ? '#' + d.id : words(d.querySelector('summary').textContent)} open`, d); d.open = false }
    for (const d of list) d.open = true
    await at(`${where}, all open`, root)
    for (const d of list) d.open = false
  }
  if (wants('start')) {
    t.who(null); await at('Whose phone', page); t.who('knut')
    for (const mode of ['learn', 'daily', 'real']) { t.show(mode); await at(`Start, ${mode}`); await openAll(`Start, ${mode}`, $('menu')) }
    for (const key of t.lessons) { t.pick(key); await at(`Start, ${key}`, stage) }
    for (let d = 0; d < 7; d++) { t.day(d); t.show('daily'); await at(`Start, daily course ${d + 1}`, stage) }
    t.day(0); t.show('real'); $('byHand').click(); await at('Realistic, by hand'); $('byHand').click()
    for (const kn of [0, 8, 17, 34]) for (const yes of ['wouldGo', 'wouldStay']) { t.wind(kn); await at(`Realistic, ${kn} knots`, stage); $(yes).click(); await at(`Realistic, ${kn} knots, ${yes}`, stage) }
    t.hours(6); await at('Realistic, a whole day'); await openAll('Realistic, a whole day', $('menu'))
    for (let i = 0; i <= +$('hour').max; i++) { $('hour').value = i; $('hour').dispatchEvent(new Event('input')); await at(`Realistic, hour ${i + 1}`, stage) }
    t.show('learn'); $('openBook').click(); await at('Lesson book', $('book')); $('book').close()
  }
  // Every action has a key: really press them, as typed in America and in Norway.
  if (wants('keys')) {
    const hit = (key, more = {}) => (document.activeElement ?? page).dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more })), press = async (key, more) => { hit(key, more); await rest(40) }
    const must = (what, ok) => { places++; if (!ok) bad.add(`Keys: ${what} didn’t work`) }, open = () => document.querySelector('dialog[open]')?.id
    document.activeElement?.blur(); t.show('learn')
    await press('d'); must('D for the daily course', $('mode-daily').checked); await press('R', { shiftKey: true }); must('R for Realistic', $('mode-real').checked)
    await press('d', { metaKey: true }); must('leaving Command and D alone', $('mode-real').checked)
    t.hours(6); await press('ArrowRight'); must('the right arrow for the next hour', $('hour').value === '1'); await press('y'); must('Y for going out', $('verdict').textContent)
    await press('l'); await press('b'); must('B for the lesson book', open() === 'book'); await press('7'); must('7 for lesson seven', !open() && $('kicker').textContent.includes('Lesson 7 '))
    await press('b'); hit('1'); await press('2');   // in one go, because a slow machine can take longer than a person between the two
    must('1 and 2 for lesson twelve', $('kicker').textContent.includes('Lesson 12 '))
    for (const [land, more] of [['an American', { code: 'Slash' }], ['a Norwegian', { code: 'Minus' }]]) { await press('?', { shiftKey: true, ...more }); must(`? on ${land} keyboard`, open() === 'keys'); await at(`The list of keys, ${t.now()}`, $('keys')); $('keys').close() }
    $('games').open = false; await press('a'); must('A for the small games', $('games').open); await press('a')
    t.sail('real'); await press('p'); must('P for a pause', t.now() === 'paused'); await press('Escape'); must('Esc to sail on', t.now() === 'race')
    await press('?', { shiftKey: true }); must('? on the water', t.now() === 'paused' && open() === 'keys'); await at('The list of keys, on the water', $('keys')); $('keys').close()
    $('opt-letters').click(); await press('x'); must('turning the letters off', t.now() === 'paused'); $('opt-letters').click(); await press('x'); must('X for the dock', t.now() === 'menu')
    t.open('parts'); await press('ArrowDown'); must('an arrow for the first part', $('playArt').querySelector('.aim') || $('playKeys').querySelector('.choices')); $('play').close()
    t.tie(t.knots[0], false); const first = $('playCount').textContent; for (let i = 0; i < 90 && $('playCount').textContent === first; i++) await press('ArrowRight'); must('the right arrow along the rope', $('playCount').textContent !== first); $('play').close()
  }
  if (wants('page')) {
    await openAll('Page', document.querySelector('main'))
    $('silentRow').click(); await at('Sound in Silent Mode, switched'); $('silentRow').click()
    $('soundRow').click(); await at('Sound, switched'); $('soundRow').click()
    const remind = $('remind')
    if (remind) { remind.open = true; for (const state of window.dailySail.remind.every()) await at(`Daily reminder, ${state}`, remind); remind.open = false }
    if (window.dailySail) {   // somewhere else than Richmond
      for (const [name, sea] of [['Bilbao', true], ['Llanfairpwllgwyngyll', false]]) { await t.there(name, sea); await at(`Realistic in ${name}`); $('more').open = true; await at(`Realistic in ${name}, more`); $('more').open = false; for (const view of ['chart', 'water']) { t.sail('real'); stage.dataset.view = view; await at(`On the water in ${name}, ${view}`, $('hud')) } t.state('menu') }
      t.where(); await at('Where to sail', $('where')); $('where').close()
      t.where([['Santa Cruz de la Sierra del Mar', 'Comunidad Autónoma de Canarias, Spain'], ['Bergen', 'Vestland, Norway'], ['A', '']].map(([name, where]) => ({ name, where, lat: 0, lon: 0 })))
      $('whereSay').textContent = 'There’s no sea with room to sail near Santa Cruz de la Sierra del Mar. Try a town by the coast.'; await at('Where to sail, places found', $('where')); $('whereSay').textContent = ''; $('where').close(); t.home()
    }
    const box = $('crewBox'), boxes = ['crew', 'install', 'crewIs'].map($).filter(Boolean), were = boxes.map((b) => b.hidden)
    if (box) {
      $('crewOpen').click(); await at('Sign in', box)
      $('crewSay').textContent = 'That code isn’t right, or it was used already. A phone or computer that’s signed in as you can make a new one, under Phones and Claude.'
      $('crewWho').textContent = 'This phone sails as Olga.'; $('crewNew').innerHTML = '<strong>ABCD-EFGH-JKLM</strong><p>It works once, within 10 minutes, and signs in as Olga.</p><p>In Claude, add a custom connector with https://daily-sail.vercel.app/mcp and enter the code there.</p>'
      for (const b of boxes) { for (const o of boxes) o.hidden = o !== b; saw.panels++; await at(`Sign in, #${b.id}`, box) }
      boxes.forEach((b, i) => { b.hidden = were[i] }); $('crewSay').textContent = $('crewNew').textContent = ''; box.close()
    }
  }
  if (wants('water')) {   // the words of every step, tip and warning, on the water
    for (const key of [...t.lessons, 'daily', 'real']) for (const view of ['chart', 'water']) {
      const say = t.sail(key), steps = say.steps.length ? say.steps : ['']
      stage.dataset.view = view
      for (const [i, step] of steps.entries()) {
        const tip = say.tips[i % Math.max(1, say.tips.length)] ?? ''
        if (step) $('taskText').textContent = step
        $('note').textContent = ''; $('coach').className = ''; $('coach').textContent = tip
        await at(`On the water, ${key} step ${i + 1}, ${view}`, $('hud'))
      }
      for (const tip of say.tips) { $('coach').textContent = tip; $('coach').className = ''; await at(`On the water, ${key}, a tip`, $('hud')) }
    }
    // What goes wrong, and what it says then.
    for (const view of ['chart', 'water']) for (const say of t.mistakes()) { stage.dataset.view = view; say.go(); await at(`On the water, ${say.name}, ${view}`, $('hud')) }
    t.state('paused'); await at('Paused', stage); await openAll('Paused', $('paused'))
  }
  if (wants('done')) for (const [key, count] of t.asks) for (let q = 0; q < count; q++) {
    t.done(key, q); const where = `Done, ${key}, question ${q + 1}`; saw.questions++
    await at(where, stage)
    $('quiz').open = true; await at(where, stage)
    const buttons = [...$('answers').children], good = buttons.find((b) => b.dataset.right !== undefined)
    for (const b of buttons) if (b !== good) { b.click(); saw.wrong++; await at(where + ', wrong', stage) }
    good.click(); if (!good.classList.contains('right')) bad.add(`${where}: the right answer doesn’t count`)
    await at(where + ', right', stage)
    if (!$('how').hidden) { $('how').open = true; await at(where + ', all open', stage) }
  }
  if (wants('games')) {
    const box = $('play')
    for (const { key, name, item, go } of t.games()) for (const [k, wrong] of [['wrong', true], ['right', false]]) {
      go(); const where = `${key}, ${name}`; await rest(20); await at(where, box)
      saw.questions++; if (wrong) saw.wrong++
      if (!t.answer(item, wrong)) { bad.add(`${where}: can’t be answered`); continue }
      await rest(); await at(`${where}, ${k}`, box)
      const next = box.querySelector('#playKeys .main'); if (!next) { bad.add(`${where}: no way on`); continue }
      next.click(); await at(`${where}, ${k}, the result`, box)
    }
    for (const key of ['parts', 'spot', 'rules', 'quiz']) { t.open(key); for (let i = 0; i < 12 && t.answer(null, true); i++) { await rest(); box.querySelector('#playKeys .main').click() } await at(`${key}, everything wrong`, box) }
    ;[...box.querySelectorAll('button')].find((b) => b.textContent === 'Another game').click(); await at('Another game', box)
    for (const knot of t.knots) for (const memory of [false, true]) {
      t.tie(knot, memory)
      for (let i = 0; i < 24; i++) {
        await rest(60); await at(`Tie a knot, ${knot}${memory ? ' from memory' : ''}, move ${i + 1}`, box)
        const row = [...box.querySelectorAll('.choices button:not(:disabled)')], sum = box.querySelector('.sum')
        if (sum) break
        if (row.length) { for (const b of row) { b.click(); if (b.classList.contains('right')) break; saw.wrong++; await at(`Tie a knot, ${knot} from memory, wrong`, box) } continue }
        const on = [...box.querySelectorAll('#playKeys button')].find((b) => /^Do this|^Done$/.test(b.textContent)); if (on) on.click()
      }
      if (!box.querySelector('.sum')) bad.add(`Tie a knot, ${knot}: never finished`); else await openAll(`Tie a knot, ${knot}, tied`, box)
    }
    box.close()
  }
  t.state('menu')
  const groups = new Map(); for (const b of bad) { const i = b.indexOf(': '), what = b.slice(i + 2); groups.set(what, [...(groups.get(what) ?? []), b.slice(0, i)]) }
  return { size: `${innerWidth} x ${innerHeight}`, places, ...saw, failures: [...groups].slice(0, n).map(([what, where]) => `${what} (${where.length > 1 ? `${where.length} places, first ` : ''}${where[0]})`), count: bad.size }
}
window.walkCheck = { walk, installed, larger, inspect }
