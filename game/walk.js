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
let big = false
export function larger(k) {
  big = k > 1
  // Words drawn as wide as the water already say so with text-size-adjust: none, and stay as they are.
  for (const r of rules()) if (r.style && r.style.getPropertyValue('text-size-adjust') !== 'none') {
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
// A person who wants what's under "More below" scrolls on, so it's out of the way here. honest() looks at the sign itself.
const signs = document.head.appendChild(document.createElement('style'))
export function inspect(where, root) { signs.textContent = '.cue{visibility:hidden!important}'; try { return look(where, root) } finally { signs.textContent = '' } }
/* A mark in a field that the browser drew, or an arrow that stands nearer the edge than the words on the other side, or over the words. */
const PLAIN = ['none', 'textfield']
function borrowed(el) {
  const s = getComputedStyle(el), kind = el.tagName === 'SELECT' ? 'drop-down' : { checkbox: 'check box', radio: 'round box', number: 'number', date: 'date', search: 'search field' }[el.type]
  if (!kind || s.opacity === '0') return ''   // drawn by its label instead
  if (!PLAIN.includes(s.appearance)) return `the browser draws the ${kind} ${nameOf(el)} itself`
  if (el.tagName !== 'SELECT') return ''
  const arrow = /right (?:calc\()?([\d.]+)px/.exec(s.backgroundPosition.split(',').at(-1)) ?? /calc\(100% - ([\d.]+)px\)/.exec(s.backgroundPosition.split(',').at(-1)), from = parseFloat(s.paddingInlineStart), end = parseFloat(s.paddingInlineEnd)
  if (s.backgroundImage === 'none' || !arrow) return `the drop-down ${nameOf(el)} has no arrow`
  if (Math.abs(+arrow[1] - from) > 1) return `the arrow in ${nameOf(el)} stands ${arrow[1]} from the edge, and the words ${from}`
  const g = document.createElement('canvas').getContext('2d'); g.font = s.font; const room = el.clientWidth - from - end, long = Math.max(0, ...[...el.selectedOptions].map((o) => g.measureText(o.text).width))
  return end < +arrow[1] + 13 + 4 || long > room + 2 ? `the words in ${nameOf(el)} run under its arrow` : ''
}
function look(where, root) {
  const bad = [...root.querySelectorAll('select, input')].filter(visible).map(borrowed).filter(Boolean).map((b) => `${where}: ${b}`), lines = [], hidden = (el) => { for (; el && el !== root; el = el.parentElement) { const s = getComputedStyle(el); if (s.position === 'absolute' && s.clipPath !== 'none') return true } return false }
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
/* Nothing may go on below the edge without a sign. This looks at what a person sees before they've scrolled, halfway and at the end. */
const scrolls = (el) => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 10
const lowest = (root, but) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), r = document.createRange(); let low = -Infinity; while (w.nextNode()) { const el = w.currentNode.parentElement; if (!w.currentNode.data.trim() || el.closest('.cue') || but?.contains(el) || !visible(el) || getComputedStyle(el).clipPath !== 'none') continue; r.selectNodeContents(w.currentNode); low = Math.max(low, r.getBoundingClientRect().bottom) } return low }
export async function honest(where, root) {
  // A screen in the frame shows all of itself at once.
  if (root.dataset.frame && root.dataset.frame !== 'page' && !big && root.scrollHeight > root.clientHeight + 1) return [`${where}: ${root.scrollHeight - root.clientHeight} points don’t fit on the screen`]
  const bad = [], sheet = root.matches('.sheet'), go = sheet ? [...root.querySelectorAll('.go')].find(visible) : null, own = scrolls(root), page = document.documentElement
  if (!sheet && !own && root.matches('dialog')) { const low = lowest(root); return low > innerHeight ? [`${where}: goes on below the screen and can’t be scrolled`] : [] }
  for (const el of root.querySelectorAll('*')) if (visible(el) && scrolls(el)) bad.push(`${where}: ${nameOf(el)} scrolls inside something else`)
  // The first screen's sheet comes up over the sea, and that's where you read it.
  const from = root.id === 'menu' ? Math.max(0, root.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(root).scrollMarginTop) || 0)) : 0
  scrollTo({ top: from, behavior: 'instant' })
  const box = own ? root : page, end = () => own ? root.scrollHeight - root.clientHeight : Math.max(0, root.getBoundingClientRect().bottom + scrollY - innerHeight)   // asked again each time, since a line can still come in
  for (const k of [0, 0.5, 1]) {
    box.scrollTo({ top: from + Math.max(0, end() - from) * k, behavior: 'instant' }); await rest(70)
    // The sign follows a frame later. On a busy computer that can take a moment, so it gets a few looks, and the last one decides.
    let found = []
    for (const more of [0, 250, 600, 1200]) {
      if (more) { box.scrollTo({ top: from + Math.max(0, end() - from) * k, behavior: 'instant' }); await rest(more) }   // a line that came in since moves the end
      found = []; const q = root.getBoundingClientRect(), edge = Math.min(innerHeight, q.bottom, go ? go.getBoundingClientRect().top : Infinity), left = lowest(root, go) - edge
      const cue = [...root.querySelectorAll('.cue')].find(visible), c = cue?.firstElementChild.getBoundingClientRect(), hit = c && document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)
      if (left > 14 && !(cue && cue.contains(hit) && c.bottom <= innerHeight + 1)) found.push(`${where}: something is cut off below with no sign of it`)
      if (cue && (k === 1 ? left <= 0 : left < -24)) found.push(`${where}: says there’s more below when there isn’t`)
      if (!found.length) break
    }
    bad.push(...found)
    if (go && k === 0) { const g = go.getBoundingClientRect(); if (g.top < 0 || g.bottom > innerHeight + 1.5) bad.push(`${where}: the main buttons aren’t in view`) }
  }
  box.scrollTo({ top: from, behavior: 'instant' }); return bad
}
/* What an answer brings has to show up where the person is looking. */
function inView(where, el, root) {
  const r = el.getBoundingClientRect(), q = root.getBoundingClientRect(), go = [...root.querySelectorAll('.go')].find((g) => visible(g) && !g.contains(el)), head = root.querySelector(':scope>header')
  const top = Math.max(0, q.top, head ? head.getBoundingClientRect().bottom - 2 : 0), low = Math.min(innerHeight, q.bottom, go ? go.getBoundingClientRect().top : Infinity)
  return r.height && (r.top < top - 1.5 || r.bottom > low + 1.5) ? [`${where}: ${nameOf(el)} appears out of sight`] : []
}
const pressIt = (el) => { for (const type of ['pointerdown', 'pointerup']) el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse' })); el.click() }
export async function walk({ only = '', n = Infinity } = {}) {
  const t = window.tour, bad = new Set(), saw = { panels: 0, questions: 0, wrong: 0 }; let places = 0, from = performance.now()
  const stage = $('stage'), page = document.body, wants = (part) => !only || only.split(',').includes(part)
  const at = async (where, root = page) => { places++; for (const b of inspect(where, root)) bad.add(b); if (performance.now() - from > 60) { await rest(); from = performance.now() } }
  const edge = async (where, root) => { for (const b of await honest(where, root)) bad.add(b) }, there = (where, el, root) => { for (const b of inView(where, el, root)) bad.add(b) }
  const openAll = async (where, root) => {   // one by one, then all together
    const list = [...root.querySelectorAll('details')].filter((d) => visible(d))
    for (const d of list) { d.open = true; saw.panels++; await at(`${where}, ${d.id ? '#' + d.id : words(d.querySelector('summary').textContent)} open`, d); d.open = false }
    for (const d of list) d.open = true
    await at(`${where}, all open`, root); if (root.matches('.sheet,dialog')) await edge(`${where}, all open`, root)
    for (const d of list) d.open = false
  }
  if (wants('start')) {
    t.who('me'); await at('Someone new', page); t.who('ana')
    for (const mode of ['learn', 'daily', 'real']) { t.show(mode); await at(`Start, ${mode}`); await edge(`Start, ${mode}`, $('menu')); await openAll(`Start, ${mode}`, $('menu')) }
    for (const key of ['short', 'long', 'medium']) { t.far(key); await at(`Start, realistic, ${key}`); await edge(`Start, realistic, ${key}`, $('menu')); if (key !== 'medium') { t.sail('real'); for (const view of ['chart', 'water']) { stage.dataset.view = view; await at(`On the water, realistic, ${key}, ${view}`, $('hud')) } t.state('menu') } }
    for (const key of t.lessons) { t.pick(key); await at(`Start, ${key}`, stage) }
    for (let d = 0; d < 7; d++) { t.day(d); t.show('daily'); await at(`Start, daily course ${d + 1}`, stage) }
    t.day(0); t.show('real'); $('ownGo').click(); await at('Your own weather', $('ownSky')); await edge('Your own weather', $('ownSky'))
    for (const r of $('ownKinds').querySelectorAll('input')) { if (!$('ownSky').open) $('ownGo').click(); r.click(); await at(`Your own weather, ${r.value}`, $('ownSky')); $('ownForm').requestSubmit(); await at(`Realistic, your own weather, ${r.value}`); if (!/your weather/.test($('title').textContent) || !/^You set this weather yourself/.test($('source').textContent)) bad.add(`Your own weather, ${r.value}: the page doesn’t say it’s yours`); $('wouldGo').click(); await at(`Realistic, your own weather, ${r.value}, asked`, stage) }
    $('ownGo').click(); await at('Your own weather, with a way back', $('ownSky')); await edge('Your own weather, with a way back', $('ownSky')); $('ownBack').click(); if (/your weather/.test($('title').textContent)) bad.add('Your own weather: no way back to the forecast')
    for (const kn of [0, 8, 17, 34]) for (const yes of ['wouldGo', 'wouldStay']) { t.wind(kn); await at(`Realistic, ${kn} knots`, stage); await edge(`Realistic, ${kn} knots`, $('menu')); $(yes).click(); await at(`Realistic, ${kn} knots, ${yes}`, stage) }
    t.old(); await at('Realistic, an old forecast', stage); await edge('Realistic, an old forecast', $('menu')); t.wind(17)
    t.hours(6); await at('Realistic, a whole day'); await openAll('Realistic, a whole day', $('menu'))
    for (let i = 0; i <= +$('hour').max; i++) { $('hour').value = i; $('hour').dispatchEvent(new Event('input')); await at(`Realistic, hour ${i + 1}`, stage) }
    t.points(); $('tally').click(); await at('Points', $('points')); await edge('Points', $('points')); for (const g of $('points').querySelectorAll('input')) { g.click(); await at('Points, another goal', $('points')) } $('points').close(); await at('Start, with points', stage); t.who('me'); $('tally').click(); await at('Points for someone alone', $('points')); $('points').close(); t.who('ana')
    t.show('learn'); $('openBook').click(); await at('Lesson book', $('book')); await edge('Lesson book', $('book')); $('book').close()
    t.missed(); await at('Something missed comes back'); $('openBook').click(); await at('Lesson book, with some to sail again', $('book')); $('book').close()
    $('backGo').click(); for (let i = 0; i < 40 && $('play').open; i++) { await at(`One more time, ${i + 1}`, $('play')); if (t.answer(null, i % 3 === 1)) await at(`One more time, ${i + 1}, answered`, $('play')); $('playKeys').querySelector('.main')?.click() } if ($('play').open) { bad.add('One more time never ends'); $('play').close() }
  }
  // The keys for sailing, really pressed, as typed in America and in Norway, with one sheet and with two.
  if (wants('keys')) {
    const hit = (key, more = {}, type = 'keydown') => (document.activeElement ?? page).dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true, ...more })), press = async (key, more) => { hit(key, more); hit(key, more, 'keyup'); await rest(40) }
    const must = (what, ok) => { places++; if (!ok) bad.add(`Keys: ${what} didn’t work`) }, open = () => document.querySelector('dialog[open]')?.id
    // Holds some keys down, and says how far the tiller and the sheets went.
    const go = (list, more = {}) => { for (const k of ['a', 'd', 'w', 's', 'i', 'k']) hit(k, {}, 'keyup'); const from = t.hold(0); for (const k of list) hit(k, more); const to = t.hold(0.15); for (const k of list) hit(k, more, 'keyup'); hit('Shift', {}, 'keyup'); return { tiller: Math.sign(to.tiller - from.tiller), main: Math.sign(Math.round((to.main - from.main) * 100)), jib: from.jib == null ? 0 : Math.sign(Math.round((to.jib - from.jib) * 100)) } }
    const two = $('opt-two').checked, is = (got, tiller, main, jib) => got.tiller === tiller && got.main === main && got.jib === jib, half = () => { t.hold(0); go(['s', 'k'], { shiftKey: true }); go(['w']) }
    const tight = () => matchMedia('(max-width: 719px), (max-height: 560px) and (min-aspect-ratio: 1/1)').matches
    for (const both of [false, true]) {
      const name = both ? ' with two sheets' : ''; if ($('opt-two').checked !== both) $('opt-two').click(); t.sail('real'); document.activeElement?.blur(); half()
      for (const [k, tiller, main] of [['ArrowLeft', -1, 0], ['a', -1, 0], ['ArrowRight', 1, 0], ['d', 1, 0], ['ArrowUp', 0, 1], ['w', 0, 1], ['ArrowDown', 0, -1], ['s', 0, -1]]) { for (let i = 0; i < 12; i++) t.hold(0.1); must(`${k}${name}`, is(go([k]), tiller, main, 0)) }
      for (let i = 0; i < 12; i++) t.hold(0.1)
      if (both) { must('I for the jib', is(go(['i']), 0, 0, 1)); must('K for the jib', is(go(['k']), 0, 0, -1)); must('W and K together', is(go(['w', 'k']), 0, 1, -1)); must('steering and the jib', is(go(['a', 'k']), -1, 0, -1)); for (let i = 0; i < 12; i++) t.hold(0.1); must('Shift and W for both', is(go(['W'], { shiftKey: true }), 0, 1, 1)); must('Shift and K for both', is(go(['K'], { shiftKey: true }), 0, -1, -1)) }
      else { must('K with one sheet', is(go(['k']), 0, 0, 0)); must('steering and the sheet', is(go(['a', 's']), -1, -1, 0)) }
      await at(`On the water with the keys beside them${name}`, $('hud'))
      await press(' ', { code: 'Space' }); must(`Space${name}`, t.hold(0).called); stage.dataset.view = 'chart'
      if (tight()) { await press('v'); must('V', t.now() === 'race'); await press('v') } else if ($('view').textContent !== 'Loading') {   // each key really changes what you see
        await press('v'); must('V for the 3D view', stage.dataset.view === 'water'); const seat = $('look').textContent; await press('c'); must('C for the other seat', stage.dataset.view === 'water' && $('look').textContent !== seat); await press('c'); must('C and back', $('look').textContent === seat); await press('v'); must('V for the chart', stage.dataset.view === 'chart'); await press('v')
        for (const id of ['view', 'look', 'pause', 'tiller', 'starboard', 'letOut', 'haulIn', 'callWord', 'actWord']) if (matchMedia('(hover: hover) and (pointer: fine)').matches && visible($(id)) && !$(id).dataset.tag) bad.add(`${id} has no key beside it`)
      }
      await press('p'); must(`P for a pause${name}`, t.now() === 'paused'); await press('p'); await press('Escape')
      if (t.now() !== 'race') t.state('race')
      await press('p'); document.activeElement?.blur(); await press('Enter'); must('Enter to sail on', t.now() === 'race'); await press('r', { metaKey: true }); must('leaving Command and R alone', !t.hold(0).reef)
    }
    if ($('opt-two').checked !== two) $('opt-two').click()
    // The lines on their cleats, with a finger: a small pull springs back, a long one stays, and a tap turns it over again.
    t.sail('hove'); await rest(300)
    const pull = async (el, far) => { const r = el.getBoundingClientRect(), to = (type, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + 20 + y })); to('pointerdown', 0); if (far) { to('pointermove', far / 2); to('pointermove', far) } to('pointerup', far); await rest(400) }, fast = () => $('act').getAttribute('aria-pressed') === 'true'
    await pull($('act'), 9); must('a small pull that springs back', !fast()); await pull($('act'), 70); must('a long pull on the line', fast()); await at('On the water with the jib made fast', $('hud')); await pull($('act'), 0); must('a tap that lets it go', !fast())
    await pull($('call'), 0); must('a tap on “Ready about?”', t.hold(0).called)
    for (const [land, more] of [['an American', { code: 'Slash' }], ['a Norwegian', { code: 'Minus' }]]) { t.sail('real'); await press('?', { shiftKey: true, ...more }); must(`? on ${land} keyboard`, t.now() === 'paused' && open() === 'keys'); await at('The list of keys', $('keys')); await edge('The list of keys', $('keys')); $('keys').close() }
    t.show('learn'); document.activeElement?.blur(); for (const k of ['l', 'd', 'b', '1', 'q', 'x']) await press(k); must('leaving the other letters alone', t.now() === 'menu' && !open() && $('mode-learn').checked)
    t.sail('real'); t.state('paused'); $('opt-letters').click(); await press('p'); must('turning the letters off', t.now() === 'paused'); $('opt-letters').click(); await press('p'); must('and on again', t.now() === 'race'); t.state('menu')
    t.open('quiz'); await press('2'); must('2 for the second answer', $('playKeys').querySelector('.main')); $('play').close()
    t.open('parts'); await press('ArrowDown'); must('an arrow for the first part', $('playArt').querySelector('.aim') || $('playKeys').querySelector('.choices')); $('play').close()
    t.tie(t.knots[0], false); const first = $('playCount').textContent; for (let i = 0; i < 90 && $('playCount').textContent === first; i++) await press('ArrowRight'); must('the right arrow along the rope', $('playCount').textContent !== first); $('play').close()
  }
  // The instruments: a press on the wind dial opens them where it stands, nothing else moves, and the first lessons have none.
  if (wants('gauges')) {
    const must = (what, ok) => { places++; if (!ok) bad.add(`Instruments: ${what}`) }, red = () => 'blood' in stage.dataset, was = red(), shown = () => !$('gauges').hidden
    // These wait for a number of pictures, not for a time: on a busy machine a picture can take a second, and everything here moves from picture to picture.
    const until = async (ok, most = 120) => { for (let i = 0; i < most && !ok(); i++) { await new Promise(requestAnimationFrame); await rest(16) } return ok() }, settled = () => until(() => !$('gauges').getAnimations().length)
    const gone = () => until(() => !shown() && !visible($('gauges')))   // it folds first
    const finger = (el) => { el?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' })); el?.click() }, where = () => ['dial', 'mini', 'bar', 'tiller', 'acts', 'ropes'].map((id) => { const r = $(id).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round).join() }).join(' ')
    t.sail('daily'); t.gauges(false); must('they show before you ask', !visible($('gauges'))); const still = (press) => { const before = where(); press(); return where() === before }   // in one go, since a tip may come or go by itself
    must('something else moved when they opened', still(() => $('dial').click())); await settled(); must('a press on the dial doesn’t open them', visible($('gauges')) && $('dial').getAttribute('aria-expanded') === 'true'); t.gauges(true); await at('Instruments, open', stage)
    must('a number is missing', [...$('readings').querySelectorAll('b')].length === 6 && [...$('readings').querySelectorAll('b')].every((b) => b.textContent.trim() && !/NaN|undefined/.test(b.textContent)))
    finger($('dial')); await rest(40); finger($('dial')); await settled(); must('a second press on the way doesn’t turn them round', shown() && visible($('gauges')))
    must('something else moved when they folded', still(() => finger($('dial')))); must('a finger doesn’t fold them', await gone()); finger($('dial')); await settled(); await rest(440)
    $('dial').focus(); $('dial').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })); must('Escape on the dial doesn’t fold them', await gone() && t.now() === 'race'); $('dial').click(); await settled(); document.activeElement?.blur()
    // The clock and the speed beside it do one thing only, and never move the instruments.
    const f = $('facts').getBoundingClientRect(), spot = (k, dy) => document.elementFromPoint(f.left + f.width * k, (f.top + f.bottom) / 2 + dy); must('the clock is too small for a thumb', f.width >= 44 && f.height >= 44)
    must('something lies over the clock', [0.05, 0.3, 0.6, 0.95].every((k) => [-18, 0, 18].every((dy) => $('facts').contains(spot(k, dy)))))
    finger(spot(0.3, 14)); must('the clock doesn’t answer a tap', 'jabs' in $('clock').dataset); await rest(1800); must('the clock stays red', !('jabs' in $('clock').dataset)); must('a tap on the clock moved the instruments', shown())
    t.drip(); await rest(700); must('the red drop doesn’t show', 'drip' in $('facts').dataset && getComputedStyle($('clock'), '::after').opacity > 0.5); { const drop = $('facts').offsetWidth; delete $('facts').dataset.drip; must('the red drop moves the instruments', $('facts').offsetWidth === drop); $('facts').dataset.drip = '' }   // in the same breath, because the boat sails on and its numbers change width
    for (let i = 0; i < 5; i++) finger($('clock')); must('five on the clock moved the instruments', shown()); await until(() => red() !== was, 600); must('five on the clock no longer turn it', red() !== was); await document.fonts.load('80px Oranienbaum'); await until(() => visible($('omen')), 600); must('the big words don’t come up', visible($('omen'))); await at('Instruments, blood mode', stage)   // while the big words show, in their own letters
   ; t.blood(false); await until(() => !visible($('omen')), 600)   // the words fade out, and would lie over the next screen
    t.sail('steer'); must('the first lessons have them', !visible($('gauges'))); $('dial').click(); must('the first lessons can open them', !visible($('gauges')))
    t.sail('daily'); must('they don’t stay as you left them', visible($('gauges'))); $('dial').click(); must('a second press doesn’t close them', await gone()); t.state('menu')
  }
  // Looking round with one finger while another one steers. Only in 3D, and close to the tiller the water still steers.
  if (wants('look')) {
    t.sail('daily'); document.activeElement?.blur(); for (let i = 0; i < 40 && stage.dataset.view !== 'water'; i++) await rest(100)
    const must = (what, ok) => { places++; if (!ok) bad.add(`Looking round: ${what}`) }, box = stage.getBoundingClientRect(), tiller = $('tiller').getBoundingClientRect(), still = t.hold(0).tiller
    const finger = (id, type, x, y, on = $('three') ?? stage.querySelector('canvas')) => on.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', bubbles: true, cancelable: true, clientX: x, clientY: y }))
    const x = box.left + box.width / 2, y = box.top + box.height * 0.42, low = tiller.top - 24, mid = tiller.left + tiller.width / 2
    if (stage.dataset.view === 'water') {
      finger(71, 'pointerdown', x, y); finger(71, 'pointermove', x - 90, y); const turned = t.glance(), steered = t.hold(0).tiller
      must('a drag to the left didn’t turn the view to the right', turned.yaw > 15 && turned.held); must('a drag on the water moved the tiller', steered === still)
      finger(72, 'pointerdown', mid, low); finger(72, 'pointermove', mid + 50, low); const both = t.hold(0.3).tiller, kept = t.glance()
      must('a second finger by the tiller didn’t steer', Math.abs(both - still) > 0.05); must('steering let go of the view', kept.held && Math.abs(kept.yaw - turned.yaw) < 0.01)
      finger(72, 'pointerup', mid + 50, low); must('lifting the steering finger let go of the view', t.glance().held)
      finger(71, 'pointerup', x - 90, y); for (let i = 0; i < 60; i++) t.glance(); must('it didn’t come back ahead', t.glance().yaw === 0)
      finger(73, 'pointerdown', mid, low); finger(73, 'pointermove', mid - 50, low); must('a drag by the tiller turned the view', !t.glance().held && t.glance().yaw === 0); finger(73, 'pointerup', mid - 50, low)
    } else must('there was no 3D to look round in', false)
    t.state('menu')
  }
  if (wants('page')) {
    t.fresh(); await at('The very first time', stage); await edge('The very first time', $('menu')); { // The opening: all of it in the window, over a sea that fills it, and its button leads to the ways to sail.
      const tall = [...document.querySelectorAll('#hail :is(h1,p,button)')]; t.opening(); await rest(80); await at('The opening', $('hail')); t.opening(); await rest(80)
      for (const el of tall.filter(visible)) { const r = el.getBoundingClientRect(); if (r.height && (r.top < 0 || r.bottom > innerHeight + 1)) bad.add(`The opening: ${nameOf(el)} isn’t in view`) }
      const sea = $('sea').getBoundingClientRect(), { clientWidth: across, clientHeight: down } = document.documentElement; if (sea.top > 1 || sea.left > 1 || sea.right < across - 1 || sea.bottom < down - 1) bad.add('The opening: the sea doesn’t fill the window')
      if (!visible($('sea')) || visible($('chart'))) bad.add('The opening: the chart shows, not the 3D sea')
      if ([...$('menu').querySelectorAll('.cue')].some(visible)) bad.add('The opening: something of the sheet shows on it')
      $('begin').click(); await rest(100); if (t.now() !== 'race' || !visible($('skip'))) bad.add('“Start sailing”, for somebody new: no look round the controls'); $('skip').click()
      await rest(300); for (const id of ['ways', 'title', 'start']) { const r = $(id).getBoundingClientRect(); if (id === 'ways' && [...$('menu').querySelectorAll('.cue')].some(visible)) continue   // it says itself that there's more below
        if (!visible($(id)) || r.top < 0 || r.bottom > innerHeight + 1) bad.add(`After the look round the controls: ${id} isn’t in view`) }
      if (visible($('begin'))) bad.add('After “Start sailing”: the opening’s words are still there')
      $('ways').querySelector('summary').click(); await rest(60); await at('The very first time, other ways to sail', stage); await edge('The very first time, other ways to sail', $('menu')); if (!visible($('modes'))) bad.add('The very first time: “Other ways to sail” doesn’t open'); $('ways').open = false;
      // Somebody who comes back gets the same sea, with today's course and a button that casts off.
      t.comeback(12); await rest(80); await at('The opening, coming back', $('hail')); t.comeback(12); await rest(80)
      if (!visible($('castOff')) || !/^Today’s course: \S/.test($('hailDay').textContent) || !/12 days in a row/.test($('hailSay').textContent)) bad.add('The opening, coming back: no name of today’s course, no days in a row or no “Cast off”')
      for (const el of document.querySelectorAll('#hail :is(h1,p,button)')) if (visible(el)) { const r = el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 1) bad.add(`The opening, coming back: ${nameOf(el)} isn’t in view`) }
      $('begin').click(); await rest(900); if (!visible($('modes')) || visible($('castOff'))) bad.add('The opening, coming back: “Other ways to sail” doesn’t lead to them')
      t.comeback(0); if (visible($('castOff'))) bad.add('The opening: “Cast off” shows for somebody who hasn’t sailed')
      t.fresh(); $('begin').click(); for (let i = 0; i < 30 && visible($('begin')); i++) await rest(100)
    }
    for (const id of ['ways', 'start', 'openBook', 'gameList', 'pick', 'days', 'setGo']) if (!visible($(id))) bad.add(`The very first time: ${id} is hidden`)
    await openAll('Page', document.querySelector('main'))
    // One settings screen, from the page and from Pause. A switch works at once.
    // The two pages to read. Someone new gets no line about what's new, and somebody who comes back gets one that's gone once it's opened.
    if (visible($('fresh'))) bad.add('The very first time: a line about what’s new')
    t.news(); t.show('real'); await at('A line about what’s new', $('fresh')); if (!visible($('fresh'))) bad.add('What’s new: no line for somebody who comes back')
    $('freshGo').click(); await at('What’s new', $('news')); await edge('What’s new', $('news')); $('newsClose').click(); if (visible($('fresh'))) bad.add('What’s new: the line stays after it’s read')
    $('newsGo').click(); if (!$('news').open) bad.add('What’s new: the link at the bottom doesn’t open it'); $('news').close()
    $('builtGo').click(); await at('How this was built', $('built')); await edge('How this was built', $('built')); $('builtClose').click(); if ($('built').open) bad.add('How this was built: the cross doesn’t close it')
    for (const d of $('newsList').querySelectorAll('details')) d.open = true; $('news').showModal(); await at('What’s new, every day open', $('news')); $('news').close()
    if ($('agentsGo')) {   // only in the app
      $('agentsGo').click(); if (!visible($('agentsCrew'))) bad.add('Connect your agent: nothing says you need a crew'); await at('Connect your agent', $('agents')); await edge('Connect your agent', $('agents'))
      for (const d of $('agentsList').querySelectorAll('details')) { d.open = true; await rest(30); await at('Connect your agent: ' + d.querySelector('summary').textContent, $('agents')); if ($('agentsList').querySelectorAll('details[open]').length !== 1) bad.add('Connect your agent: more than one app stands open') }
      $('agentsClose').click(); if ($('agents').open) bad.add('Connect your agent: the cross doesn’t close it')
    }
    if (!visible($('tell'))) bad.add('The bottom of the page: no way to copy the technical details')
    for (const e of document.querySelectorAll('footer nav :is(a,button)')) { const r = e.getBoundingClientRect(); if (!visible(e) || r.height < 44 || r.width < 44) bad.add(`The bottom of the page: ${words(e.textContent)} is hidden, or smaller than a thumb`) }
    // The badges under the log: each flag says what it takes, and a second press goes back to the one to aim for.
    const says = () => $('lockerSay').textContent, first = $('lockerFlags').firstChild; first.click(); first.click(); const aim = says();   // the walk has filled the log behind its back if (!/^(One to aim for|Nearly yours|None is close yet|All of them)/.test(aim)) bad.add(`Badges under the log: nothing to aim for, “${aim}”`)
    for (const f of $('lockerFlags').children) { f.click(); await at(`Badges under the log, ${f.id}`, $('locker')); if (!says().startsWith(f.getAttribute('aria-label').split(',')[0])) bad.add(`Badges under the log: ${f.id} says nothing about itself`); f.click(); if (says() !== aim) bad.add(`Badges under the log: ${f.id} stays when it’s pressed again`) }
    for (const id of ['badgesGo', 'lockerAll']) { $(id).click(); await rest(60); if (!$('points').open || !visible($('badges'))) bad.add(`Badges: ${id} doesn’t open them`); $('points').close() }
    const set = $('settings'); $('setGo').click(); await at('Settings', set); await edge('Settings', set)
    for (const b of set.querySelectorAll('input')) { b.click(); await at(`Settings, ${b.id} switched`, set); b.click() }
    if ($('remind')) for (const state of window.dailySail.remind.every()) { await at(`Daily reminder, ${state}`, set); await edge(`Daily reminder, ${state}`, set) }
    $('settingsClose').click(); t.sail('real'); t.state('paused'); $('tune').click(); await at('Settings from Pause', set); if (!set.open) bad.add('Settings from Pause: didn’t open'); $('settingsClose').click(); if (t.now() !== 'paused') bad.add('Settings from Pause: lost the sail'); t.state('menu')
    if (window.dailySail) {   // somewhere else than Richmond
      for (const [name, sea] of [['Bilbao', true], ['Llanfairpwllgwyngyll', false]]) { await t.there(name, sea); await at(`Realistic in ${name}`); $('more').open = true; await at(`Realistic in ${name}, more`); $('more').open = false; for (const view of ['chart', 'water']) { t.sail('real'); stage.dataset.view = view; await at(`On the water in ${name}, ${view}`, $('hud')) } t.state('menu') }
      t.where(); await at('Where to sail', $('where')); await edge('Where to sail', $('where')); $('where').close(); t.been(); t.where(); await at('Where to sail, been before', $('where')); await edge('Where to sail, been before', $('where')); $('where').close(); t.been(null)
      t.where([['Santa Cruz de la Sierra del Mar', 'Comunidad Autónoma de Canarias, Spain'], ['Bergen', 'Vestland, Norway'], ['A', '']].map(([name, where]) => ({ name, where, lat: 0, lon: 0 })))
      $('whereSay').textContent = 'There’s no sea with room to sail near Santa Cruz de la Sierra del Mar. Try a town by the coast.'; await at('Where to sail, places found', $('where')); $('whereSay').textContent = ''; $('where').close(); t.home()
      // Another day: from before the tide data starts, with a tide, and one of your own sails again.
      for (const [day, tide] of [['1953-01-31', false], ['2024-09-26', true]]) {
        t.past(day, tide); await at(`Another day, ${day}`); await edge(`Another day, ${day}`, $('menu')); $('more').open = true; await at(`Another day, ${day}, more`); $('more').open = false
        for (const view of ['chart', 'water']) { t.sail('real'); stage.dataset.view = view; await at(`On the water on ${day}, ${view}`, $('hud')) } t.state('menu')
      }
      await t.there('Llanfairpwllgwyngyll', false); t.past('1953-01-31', false); await at('Another day in Llanfairpwllgwyngyll'); if (!/no tide or current/i.test($('source').textContent)) bad.add('Another day: doesn’t say that there’s no tide'); t.home()
      t.sails([]); await at('Another day, no sails yet', $('otherDay')); await edge('Another day, no sails yet', $('otherDay')); $('otherDay').close()
      // A finished sail is kept, and opens again with the same way round.
      t.done('real', 3); const sailed = $('line').textContent; t.state('menu'); t.days(); const rows = $('sailList').querySelectorAll('button'); if (rows.length !== 1) bad.add(`Another day: a finished sail left ${rows.length} rows`); await at('Another day, the sail you just finished', $('otherDay'))
      if (rows.length) { await t.resail(); t.sail('again'); await at('Sailing it again', $('hud')); t.done('again', 3); await at('Sailed again', stage); if (!/your earlier sail/.test($('versus').textContent) || $('versus').hidden) bad.add(`Sailed again: isn’t set against the earlier sail (${sailed})`); t.state('menu'); t.days(); if ($('sailList').querySelectorAll('button').length !== 1) bad.add('Sailed again: kept twice'); $('otherDay').close(); t.rightNow() }
      t.sails(['Puerto Deportivo de Santa Cruz de la Palma', 'Llanfairpwllgwyngyll', '', 'Bergen', '']); $('daySay').textContent = 'You need a signal for another day. Your own sails below work without one.'; await at('Another day, with sails', $('otherDay')); await edge('Another day, with sails', $('otherDay'))
      await t.resail(); await at('One of your sails again'); if (!/Your own sail/.test($('source').textContent) || $('whenNow').hidden) bad.add('One of your sails again: didn’t open'); t.rightNow(); if (!$('whenNow').hidden) bad.add('Back to right now: didn’t go back'); t.sails(null)
      // Into a harbor: the start, the list, and the way in with everything you can hear there.
      for (const name of ['Marina Bay Yacht Harbor', 'Puerto Deportivo de Santa Cruz de la Palma']) { t.haven(name); await at(`Into ${name}`); await edge(`Into ${name}`, $('menu')); $('more').open = true; await at(`Into ${name}, more`); $('more').open = false }
      for (const say of [undefined, 'Puerto Deportivo de Santa Cruz de la Palma has no way in that’s wide enough to sail, or no dock on the map. Try another one.']) { t.havens(['Marina Bay Yacht Harbor', 'Puerto Deportivo de Santa Cruz de la Palma', 'A', 'Harbor '.repeat(4), 'Harbor '.repeat(5), 'Point San Pablo Yacht Harbor', 'Loch Lomond Marina at San Rafael', 'Richmond Yacht Harbor and Marina West'].map((name, i) => ({ name, lat: 37.9 + i / 20, lon: -122.3 })), say); await at('The list of harbors', $('havens')); await edge('The list of harbors', $('havens')) }
      $('havens').close(); const tips = t.pilot()
      for (const view of ['chart', 'water']) { t.sail('real'); stage.dataset.view = view; for (const [i, tip] of tips.entries()) { t.coach(tip); await at(`On the way in, ${view}, ${i + 1}`, $('hud')) } }
      for (const kind of ['again', 'tow']) { t.haven(); t.help(kind); for (const view of ['chart', 'water']) { stage.dataset.view = view; await at(`Help into the harbor, ${kind}, ${view}`, $('hud')); if (!visible($('act'))) bad.add(`Help into the harbor: no button for ${kind}`) } t.state('paused'); await at(`Paused in the harbor, ${kind}`, $('paused')); if ($('landAgain').hidden) bad.add('Paused in the harbor: no help') }
      t.haven(); t.docked(); await at('Alongside'); await edge('Alongside', $('done')); $('toHow').click(); await at('Alongside, how it went', stage); t.state('menu'); t.home()
    }
    // A live race: everyone who can be at the start, all there is to read on the water, and every way it can end.
    if (window.dailySail?.race) {
      const [x, y, z] = t.names, names = { ana: x, bo: y, cy: z }
      for (const kind of ['nobody', 'only you', 'alone', 'waiting', 'here', 'set', 'mine', 'busy', 'back', 'elsewhere']) { t.race(kind, names); await at(`Live race, ${kind}`); await edge(`Live race, ${kind}`, $('menu')); if (!visible($('start')) || $('start').disabled) bad.add(`Live race, ${kind}: nothing to press`) }
      t.race('alone', names); $('liveNote').textContent = 'This browser can’t send or copy it. Tell them yourself: “I’m at the start of a live race in Daily sail. Open the app, tap “Live race”, and sail against me.”'; $('liveNote').hidden = false; await at('Live race, a browser that can’t copy'); await edge('Live race, a browser that can’t copy', $('menu')); $('liveNote').hidden = true
      for (const text of t.against(z)) for (const view of ['chart', 'water']) { stage.dataset.view = view; t.word(text); await at(`Live race, ${view}, “${text.slice(0, 24)}”`, $('hud')) }
      t.state('paused'); await at('Live race, paused', stage); if (!visible($('pausedSay'))) bad.add('Live race, paused: doesn’t say the clock runs on')
      for (const kind of ['waiting', 'theirs', 'left', 'gone']) { t.home(kind, z); await at(`Live race, the end, ${kind}`, stage); await edge(`Live race, the end, ${kind}`, $('done')) }
      t.noRace(); t.call(['bo']); await at('Someone is at the start', stage); await edge('Someone is at the start', $('menu')); if (!visible($('calling'))) bad.add('Someone is at the start: nothing says so'); t.call(); t.crew({})
    }
    // Another boat close beside you on the chart: nothing the picture does then may push the words about.
    for (const now of t.reefs) { t.reefing(now); if ($('act').dataset.on !== now) bad.add(`The reef line says ${$('act').dataset.on} instead of ${now}`); await at(`The reef line, ${now}`, $('hud')) }
    for (const kind of [...t.kinds, ...(window.dailySail?.race ? ['live'] : [])]) for (const cm of [400, 0]) { t.beside(kind, cm); await rest(60); await at(`Beside another boat, ${kind}, ${cm ? 'close' : 'touching'}`, $('hud')) }
    t.state('menu'); if (window.dailySail?.race) t.noRace()
    // Alone, two and a full crew, with the longest names there can be.
    for (const n of [1, 2, 8]) {
      t.full(n); await at(`A crew of ${n}`)
      $('tally').click(); await at(`A crew of ${n}, points`, $('points')); await edge(`A crew of ${n}, points`, $('points')); $('points').close()
    }
    t.crew({}); t.who('me')
    const box = $('crewBox')
    if (box) {
      const all = [...box.querySelectorAll('[id]')], were = all.map((e) => [e, e.hidden, e.firstElementChild || e.matches('input') ? null : e.textContent]), long = t.names[2]
      const show = async (where, panel, set, open = []) => { for (const b of ['install', 'crewOut', 'crewMake', 'crewAsk', 'crewIn', 'crewIs', 'crewLost']) $(b).hidden = b !== panel; for (const id of open) $(id).hidden = false; for (const [id, words] of Object.entries(set)) $(id).textContent = words; saw.panels++; await at(where, box); await edge(where, box) }
      const tag = $('crewOpen').lastElementChild, said = tag.textContent; for (const words of ['Start or join a crew', 'You’re invited', long]) { tag.textContent = words; await at('The first screen, with the crew button') } tag.textContent = said
      $('crewOpen').click(); await at('You and your crew', box)
      await show('Put it on the Home Screen, with an invite', 'install', { crewTitle: 'Your invite goes in the app', installWhy: 'Put Daily sail on your Home Screen and open it there. Your invite comes along.', installCode: 'If the app asks for your invite, it’s ABCD-EFGH-JKLM' }, ['installCode'])
      await show('Ways in', 'crewOut', { crewTitle: 'Sail with a crew', crewMeSay: 'A first name, up to 16 letters.', crewSay: 'That one isn’t right, it’s too old, or it was used already. Ask for a new one.', keyNo: 'No passkey was used. If you have none on this phone, use an invite, or “Add a phone” on one that’s signed in.', }, ['crewAgain', 'crewStart', 'crewAlone'])
      $('crewLetters').open = true; await at('Ways in, typing letters', box); $('crewLetters').open = false
      for (const [where, before] of [['Start a crew', false], ['Start a crew, on a phone that was in one', true]]) {
        if (before) $('crewMake').dataset.had = ''
        await show(where, 'crewMake', { crewTitle: 'Start a crew', makeWhy: before ? 'This phone has been in a crew, or has an invite to one. A new crew starts with an empty log.' : 'You get a crew of your own, with only you in it and what you’ve sailed on this phone. Then you invite people.', makeKey: 'Your phone then asks for your face, your finger or your screen lock. That’s your way back in on any phone of yours. No code, no password.', startSay: 'Nothing was saved, and there’s no crew yet. Try again, or start without a passkey. Then this phone is your only way in, until you add another.', oldWhy: 'In a crew already, or did someone give you a link? Then don’t start a new one. Your log is in the crew you have.', makeGo: before ? 'Start a new, empty crew' : 'Start my crew', makeNot: before ? 'Open my invite' : 'Go to the crew I have' }, ['makeGo', 'makeBare'])
      }
      delete $('crewMake').dataset.had
      await show('An invite', 'crewAsk', { crewTitle: `${long} invited you`, askWhy: `Sail with ${t.names.join(', ')}? You share one log, with the same daily course and one goal for the week. They see your first name, your laps and your points.`, askSay: 'A first name, up to 16 letters.', askGo: 'Join the crew' }, ['askNamed', 'askGo'])
      await show('A code for your own phone', 'crewAsk', { crewTitle: `Is this you, ${long}?`, askWhy: `This phone will sail as ${long}, with the same crew and the same log.`, askGo: 'Yes, sign in' })
      await show('Just joined', 'crewIn', { crewTitle: `You’re in, ${long}`, inWho: `You sail with ${t.names.join(', ')}. What you sailed on this phone before is in the log too.`, inSay: 'Nothing was saved. Tap the button to try again.' }, ['inKey', 'inSave']); $('inKey').hidden = $('inSave').hidden = true
      await show('A crew of your own', 'crewIn', { crewTitle: `Your crew is ready, ${long}`, inWho: 'It’s only you so far. Invite someone now, or later: tap “Your crew” on the first screen. Your passkey is saved, so you can get back in on any phone of yours.' }, ['inMore'])
      $('crewData').open = true; $('crewAll').replaceChildren(...t.names.map((n) => Object.assign(document.createElement('li'), { textContent: n })))
      const scan = '<svg class="scan" viewBox="0 0 45 45"><path d="M4 4h37v37h-37z"/></svg>'
      $('inviteNew').innerHTML = `<p>Next to each other? Let them scan this with their camera. Otherwise, send the link.</p>${scan}<button class="main">Copy the link</button><p>https://dailysail.app/crew#join=ABCD-EFGH-JKLM</p><p>It lets one person in, once, within 3 days. The letters, if they need them:</p><strong class="code">ABCD-EFGH-JKLM</strong>`
      $('phoneNew').innerHTML = `${scan}<p>It works once, within 10 minutes, and signs in as ${long}. Keep it to yourself. Without a camera, open Daily sail there and type:</p><strong class="code">ABCD-EFGH</strong>`
      $('crewClaude').click(); $('claudeCode').innerHTML = '<p>Type this on that page. It works once, within 10 minutes.</p><strong class="code">ABCD-EFGH</strong>'
      $('appsAll').innerHTML = ['Claude', 'An assistant with quite a long name'].map((n) => `<li><span><b>${n}</b><small>This computer, since September 28, 2026</small></span><button>Disconnect</button></li>`).join('')
      await show('In a crew', 'crewIs', { crewTitle: 'You and your crew', nameNew: 'A first name, up to 16 letters.', keySay: 'You have a passkey, so you can get back in on any phone of yours. Open Daily sail there and tap “Use my passkey”.', dataSay: 'That didn’t go through. Try again in a minute.', appsSay: 'We couldn’t check which apps are connected. Open this screen again in a moment.', crewBack: 'Nobody had sailed with this crew for a year, so its log was going to be deleted on September 28, 2028. You’re back, so it stays.' }, ['crewBack', 'keyAdd', 'crewOther'])
      $('crewData').open = false; for (const id of ['inviteNew', 'phoneNew', 'claudeNew', 'appsAll', 'crewAll']) $(id).replaceChildren()
      const lost = 'This takes a passkey, and this browser can’t keep one. Open Daily sail in another browser or on another phone of yours, and do it there.'
      await show('Sign out everywhere else', 'crewLost', { crewTitle: 'Sign out everywhere else', lostKey: lost, lostSay: 'No passkey was used, so nothing changed. If yours isn’t on this phone, save another one first, on the screen before this.' }, ['lostWhat', 'lostRow']); $('lostWhat').hidden = $('lostRow').hidden = true
      await show('Signed out everywhere else', 'crewLost', { crewTitle: 'Signed out everywhere else', lostSay: '' }, ['lostDone'])
      box.close(); const mv = $('moveBox'), keep = [...mv.querySelectorAll('[id]')].map((e) => [e, e.hidden, e.firstElementChild ? null : e.textContent]), names = [...mv.querySelectorAll('.home')].map((e) => [e, e.textContent]); for (const [e] of names) e.textContent = 'dailysail.app'; $('moved').hidden = false; await at('The app has moved, the line'); mv.showModal()
      for (const [where, set, steps] of [
        ['on the way', { moveWhy: 'It’s at dailysail.app now. Taking you there…', moveGo: 'Stay here' }], ['an installed app', { moveWhy: 'It’s at dailysail.app now. What you’ve sailed, your name and your crew come along. If this is an installed app, install it again there and remove this one.', moveSay: 'The new address didn’t answer. Everything still works here, so try again later.', moveGo: 'Take me there' }],
        ['an iPhone without a crew', { moveWhy: 'It’s at dailysail.app now. Your log is only on this phone, and an iPhone lets no app hand it to another. A crew does: start one with just your first name, even if you’re the only one in it. Then come back to this screen.', moveSay: '', moveGo: 'Start a crew' }], ['an iPhone in a crew', { moveWhy: 'It’s at dailysail.app now. Your crew and its log are there already. You only have to sign in.', moveCode: 'ABCD-EFGH', moveSay: 'We couldn’t get your letters. You need a signal for this. Try again in a minute.', moveGo: 'Get new letters' }, true]]) {
        $('moveSteps').hidden = !steps; for (const [id, words] of Object.entries(set)) $(id).textContent = words; saw.panels++; await at(`The app has moved, ${where}`, mv); await edge(`The app has moved, ${where}`, mv)
      }
      mv.close(); $('moved').hidden = true; for (const [e, hidden, words] of keep) { e.hidden = hidden; if (words !== null) e.textContent = words } for (const [e, words] of names) e.textContent = words
      for (const [e, hidden, words] of were) { e.hidden = hidden; if (words !== null) e.textContent = words }
      box.close()
    }
  }
  if (wants('controls')) {   // the look round the controls: each step before and after you've tried it, with a tiller and with a wheel
    const lit = { tiller: 'tiller', sheet: 'sheet', jib: 'which', call: 'call', reef: 'act', dial: 'dial' }
    for (const wheel of [false, true]) {
      if ($('opt-wheel').checked !== wheel) $('opt-wheel').click()
      for (let i = 0, n = t.controls(0); i < n; i++) for (const did of [false, true]) for (const view of ['chart', 'water']) {
        t.controls(i, did); stage.dataset.view = view; const where = `The controls, ${stage.dataset.lit}${did ? ', tried' : ''}, ${view}${wheel ? ', with a wheel' : ''}`; await at(where, $('hud'))
        for (const id of [lit[stage.dataset.lit], 'skip']) if (!visible($(id))) bad.add(`${where}: ${id} isn’t there to try`)
        if (did && !$('coach').textContent) bad.add(`${where}: nothing says what it did`)
      }
      $('opt-wheel').click(); if ($('opt-wheel').checked !== !wheel) bad.add('The controls: the wheel didn’t switch')
    }
    if ($('opt-wheel').checked) $('opt-wheel').click()
    t.toured(); await at('The controls, all tried', stage); await edge('The controls, all tried', $('done')); if ($('next').textContent.length < 5) bad.add('The controls, all tried: nothing leads on'); $('ashore').click(); await at('Ashore after the controls', stage)
  }
  if (wants('water')) {   // the words of every step, tip and warning, on the water
    for (const key of [...t.lessons, 'daily', 'real']) for (const view of ['chart', 'water']) {
      const say = t.sail(key), steps = say.steps.length ? say.steps : ['']
      stage.dataset.view = view
      for (const [i, step] of steps.entries()) {
        const tip = say.tips[i % Math.max(1, say.tips.length)] ?? ''
        if (step) $('taskText').textContent = step
        $('note').textContent = ''; $('coach').className = ''; t.coach(tip)
        await at(`On the water, ${key} step ${i + 1}, ${view}`, $('hud'))
      }
      for (const tip of say.tips) { t.coach(tip); $('coach').className = ''; await at(`On the water, ${key}, a tip`, $('hud')) }
    }
    // Every word you can look up, in the place of the tip, under the longest step there is.
    for (const view of ['chart', 'water']) { t.sail('points'); stage.dataset.view = view; for (const name of t.words) { const say = t.lookUp(name); if (!say) bad.add(`${name} means nothing`); saw.words = (saw.words ?? 0) + 1; await at(`On the water, what “${name}” means, ${view}`, $('hud')) } t.lookUp('') }
    // What goes wrong, and what it says then.
    for (const view of ['chart', 'water']) for (const say of t.mistakes()) { stage.dataset.view = view; say.go(); await at(`On the water, ${say.name}, ${view}`, $('hud')) }
    // Everything at once: the instruments open, while something goes wrong or a boat calls.
    t.gauges(true)
    for (const say of t.mistakes()) { stage.dataset.view = 'chart'; say.go(); await at(`Instruments open, ${say.name}`, $('hud')) }
    for (const view of ['chart', 'water']) for (const a of t.airs) { stage.dataset.view = view; t.air(a); if (view === 'water') t.see(); const where = `Instruments open and the radio, ${view}, ${a.kind}, ${a.answer}`; if (!visible($('air'))) bad.add(`${where}: nobody calls`); await at(where, $('hud')) }
    for (const view of ['chart', 'water']) for (const line of t.boats(true).slice(0, 3)) { stage.dataset.view = view; if (view === 'water') t.see(); $('note').textContent = ''; $('coach').className = ''; t.coach(line); await at(`Instruments open, other boats, ${view}, ${line.slice(0, 60)}`, $('hud')) }
    t.gauges(false)
    for (const real of [false, true]) {
      if (real) for (const view of ['chart', 'water']) for (const a of t.airs) { stage.dataset.view = view; t.air(a); const where = `The radio, ${view}, ${a.kind}, ${a.answer}`; if (!visible($('air'))) bad.add(`${where}: nobody calls`); await at(where, $('hud')) }
      for (const view of ['chart', 'water']) for (const line of t.boats(real)) { stage.dataset.view = view; if (view === 'water') t.see(); $('note').textContent = ''; $('coach').className = ''; t.coach(line); await at(`On the water, other boats, ${view}, ${line.slice(0, 60)}`, $('hud')) }
      t.state('paused'); await openAll(`Paused with ${real ? 'real' : 'made-up'} boats`, $('paused')); t.show('real'); await openAll(`Realistic with ${real ? 'real' : 'made-up'} boats`, $('menu'))
    }
    t.sail('real'); t.state('paused'); await at('Paused', stage); await edge('Paused', $('paused')); await openAll('Paused', $('paused'))
  }
  if (wants('done')) for (const [key, count] of t.asks) for (let q = 0; q < count; q++) {
    t.done(key, q); const where = `Done, ${key}, question ${q + 1}`, done = $('done'); saw.questions++
    if (!q) { await edge(where, done); await at(where, stage); if (!$('toHow').hidden) { $('toHow').click(); await edge(`${where}, how it went`, done); await at(`${where}, how it went`, stage); $('back').click(); if ($('got').hidden) bad.add(`${where}: no way back to the result`) } }
    $('toQuiz').click(); await edge(`${where}, asked`, done); await at(where, stage)
    const buttons = [...$('answers').children], good = buttons.find((b) => b.dataset.right !== undefined), press = (b) => { b.scrollIntoView({ block: 'nearest', behavior: 'instant' }); b.click() }
    for (const b of buttons) if (b !== good) { press(b); saw.wrong++; there(where + ', wrong', b.lastElementChild, done); await at(where + ', wrong', stage) }
    press(good); if (!good.classList.contains('right')) bad.add(`${where}: the right answer doesn’t count`)
    there(where + ', right', $('why'), done); await edge(where + ', right', done); await at(where + ', right', stage)
  }
  if (wants('done')) {   // the same sheets and the water while the sea is blood, and with what runs shown over it
    $('opt-runs').click(); t.blood(true)
    const taken = () => { $('note').textContent = 'The phone took the 3D view back, so it’s starting again. Sail on by the chart.' }   // the longest line, and it stays for 15 seconds
    for (const view of ['chart', 'water']) { t.sail('real'); stage.dataset.view = view; $('runs').hidden = false; $('runs').textContent = 'Chart. nalu on WebGL is ready\n60 pictures a second, 1290 × 2796\nNot Blood: this browser has WebGPU, but no graphics chip for it'; taken(); await at(`Blood, on the water, ${view}`, $('hud')) }
    t.boats(true); t.state('paused'); taken(); await at('Blood, paused', stage); t.done('day0', 0); taken(); await at('Blood, done', stage); await edge('Blood, done', $('done')); for (let i = 0; i < 20 && !visible($('omen')); i++) await rest(50)   // it fades in
    if (!visible($('omen'))) bad.add('Blood, done: the big time doesn’t show')
    t.blood(false); $('opt-runs').click()
  }
  if (wants('done')) {   // a dare that came with a link: the start, the end, and one that can't be read
    for (const [name, days] of [['Maximiliane Ros', 0], ['', 40], [null, 0]]) { const where = `A dare, ${name === null ? 'broken' : name || 'no name'}`; t.dare(name, days); await at(where, stage); await edge(where, $('menu')); if (!visible($('rival'))) bad.add(`${where}: nothing says so`) }
    t.dare('Maximiliane Ros'); t.done('day0', 0); await at('Done, a dare', stage); await edge('Done, a dare', $('done')); if (window.dailySail && !visible($('dare'))) bad.add('Done, a dare: no way to send one back'); t.noDare()
    if ($('lapBox')) { t.done('day0', 0); for (let i = 0; i < 200 && !await t.sends(); i++) await rest(50); await at('Send your lap', $('lapBox')); await edge('Send your lap', $('lapBox')); if (!visible($('lapPic'))) bad.add('Send your lap: no picture'); $('lapSay').textContent = 'This browser can’t copy a picture. Press it with the right button to save it.'; await at('A lap that wasn’t copied', $('lapBox')); $('lapBox').close() }
  }
  if (wants('done')) { t.done('day0', 0); for (let i = 0; i < t.badges; i += 2) { t.win(i, i + 2); await at(`Done, new badges ${i + 1}`, stage) } await edge('Done, new badges', $('done')); t.win(0, 1); await at('Done, a first badge', stage); $('won').querySelector('button').click(); await rest(60); if (!$('points').open) bad.add('Done, a first badge: it doesn’t lead to all of them'); $('points').close() }
  if (wants('done') && $('nameBox')) { t.state('menu'); t.named(); await at('What to call you', $('nameBox')); await edge('What to call you', $('nameBox')); $('nameSay').textContent = 'A first name, up to 16 letters.'; await at('Not a name', $('nameBox')); $('nameBox').close() }
  if (wants('done')) { t.done('day0', 0); for (const line of t.lines) { t.says(line); await at(`Done, the pelican, ${line.join(' ')}`, stage) } for (const line of t.warnings) { t.warn(line); await at(`Done, the pelican, ${line.id}`, stage) } }
  if (wants('games')) {
    const box = $('play')
    for (const { key, name, item, go } of t.games()) for (const [k, wrong] of [['wrong', true], ['right', false]]) {
      go(); const where = `${key}, ${name}`; await rest(20); if (!wrong) await edge(where, box); await at(where, box); box.scrollTop = box.scrollHeight
      saw.questions++; if (wrong) saw.wrong++
      // A tap lights up the part it hit, there and nowhere else.
      const miss = wrong && t.miss(item)
      if (miss) { const r = miss.lit[0]?.getBoundingClientRect(), [x, y] = miss.at; if (!r || x < r.left - 6 || x > r.right + 6 || y < r.top - 6 || y > r.bottom + 6) bad.add(`${where}: a tap on the ${miss.name} lights up somewhere else`); if (!miss.says.includes(miss.name)) bad.add(`${where}: a tap on the ${miss.name} gets “${miss.says}”`) }
      if (!t.answer(item, wrong)) { bad.add(`${where}: can’t be answered`); continue }
      await rest(20); await edge(`${where}, ${k}`, box); there(`${where}, ${k}`, $('playSay'), box); if (box.querySelector('#playKeys .main')) there(`${where}, ${k}`, box.querySelector('#playKeys .main'), box)
      await at(`${where}, ${k}`, box)
      const next = box.querySelector('#playKeys .main'); if (!next) { bad.add(`${where}: no way on`); continue }
      next.click(); await at(`${where}, ${k}, the result`, box)
    }
    t.open('radio'); await at('On the radio, the lessons', box); await edge('On the radio, the lessons', box); $('realRadio').showModal(); await at('Using a real radio', $('realRadio')); await edge('Using a real radio', $('realRadio')); $('realRadio').close()
    for (const key of ['parts', 'spot', 'rules', 'quiz', ...t.radio]) { t.radio.includes(key) ? t.open('radio', key) : t.open(key); for (let i = 0; i < 12 && t.answer(null, true); i++) { await rest(); box.querySelector('#playKeys .main').click() } await at(`${key}, everything wrong`, box) }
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
