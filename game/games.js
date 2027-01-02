// Small games: tie a knot, spot a knot, find the part, who gives way, quick quiz, on the radio.
import { colorsOf } from './colors.js'
import { KNOTS, build, drawKnot } from './knots.js'
import { SETS, centerOf, drawBoat, glow, tapped, toDrawing } from './parts.js'
import { MEETINGS, meet, givesWay, tackOf } from './rules.js'
import { QUIZ } from './quiz.js'
import { short } from './again.js'
import { COUNTRIES, COURSES, RADIO, SOURCES, itemOf, itemsOf, nextOf } from './radio.js'

export const GAMES = [
  { key: 'tie', name: 'Tie a knot', line: 'Drag the end of the rope, then do it from memory.' },
  { key: 'parts', name: 'Find the part', line: 'Tap the gooseneck. No, the other one.' },
  { key: 'spot', name: 'Spot the knot', line: 'Which knot is it, and which one do you need?' },
  { key: 'rules', name: 'Who gives way?', line: 'Two boats, one patch of water. Make the call.' },
  { key: 'quiz', name: 'Quick quiz', line: 'Six questions from the whole course.' },
  { key: 'radio', name: 'On the radio', line: 'When to call, what to say, and when to keep quiet.' },
]
export const TIES = ['eight', 'bowline', 'cleat', 'round', 'clove', 'square']
/** A question by the name the log knows it by, such as "quiz:1ab2c", or null when there's no such question any more. */
export function question(id) {
  const [game, key, how] = id.split(':')
  if (game === 'quiz') { const item = QUIZ.find((q) => short(q[0]) === key); return item ? { game, item } : null }
  if (game === 'radio') { const item = itemOf(key); return item ? { game, item } : null }
  if (game === 'parts') { const set = SETS.find((s) => key in s.parts); return set ? { game, item: { set, key, name: how === 'name' } } : null }
  if (game === 'rules') return [...MEETINGS, 'tacks', 'same'].includes(key) ? { game, item: { kind: key, n: 0 } } : null
  if (game === 'spot') { const [what, knot] = key.split('-'); return key === 'pair' ? { game, item: { pair: true } } : ['see', 'need'].includes(what) && KNOTS[knot] ? { game, item: { [what]: knot } } : null }
  return null
}
const nameOf = (game, item) => game === 'quiz' ? 'quiz:' + short(item[0]) : game === 'parts' ? `parts:${item.key}${item.name ? ':name' : ''}` : game === 'rules' ? 'rules:' + item.kind : game === 'radio' ? 'radio:' + item.id : 'spot:' + (item.pair ? 'pair' : item.see ? 'see-' + item.see : 'need-' + item.need)
const dayNumber = (date) => Math.round(Date.parse(date + 'T00:00Z') / 864e5)
export const gameOfDay = (date) => GAMES[dayNumber(date) % GAMES.length]
export const knotOfDay = (date) => TIES[Math.floor(dayNumber(date) / GAMES.length) % TIES.length]

const $ = (id) => document.getElementById(id)
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }
// Whatever the main button is, Enter presses it. The others get a number by themselves: see keys.js.
const button = (text, onclick, cls = '') => { const b = el('button', { type: 'button', textContent: text, onclick, className: cls }); if (cls === 'main') b.dataset.press = 'Enter'; return b }

// api: { today, who, played, rival, save, seeded, load, store }
export function createGames(api) {
  const box = $('play'), title = $('playTitle'), count = $('playCount'), ask = $('playAsk'), art = $('playArt'), say = $('playSay'), keys = $('playKeys')
  let game, mix = null, order, at, right, missed, began, round = {}, stop = () => {}, waiting = false, quick = false, best = ''
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const shuffle = (list, random) => list.map((v) => [random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1])
  const skills = () => api.load('skills', {})
  const id = (item) => `${game}:${item}`

  // The first round of the day is the same for both of you. After that, what you missed comes first.
  function choose(items, name, n) {
    const first = !(round[game] ?? 0) && !api.played(game), random = first ? api.seeded(api.today() + game) : Math.random
    const mixed = shuffle(items, random)
    if (!first) { const s = skills(); mixed.sort((a, b) => (s[id(name(a))] ?? 1) - (s[id(name(b))] ?? 1)) }
    return shuffle(mixed.slice(0, n), random)
  }
  function learn(item, ok) { const s = skills(); s[id(item)] = ok ? Math.min(6, (s[id(item)] ?? 1) + 1) : 0; api.store('skills', s) }

  function open(key, option, only, named = key) {
    stop(); stop = () => {}
    game = key; mix = null; if (!box.open) box.showModal()
    title.textContent = GAMES.find((g) => g.key === key).name
    at = right = 0; missed = []; began = performance.now(); waiting = false; api.began?.(named)
    clear()
    if (key === 'tie') return tie(option ?? knotOfDay(api.today()))
    if (key === 'parts') {
      const set = SETS[(dayNumber(api.today()) + (round.parts ?? 0)) % SETS.length]
      order = choose(Object.keys(set.parts), (k) => k, Math.min(8, Object.keys(set.parts).length)).map((k, i) => ({ set, key: k, name: i % 4 === 3 }))
    }
    if (key === 'spot') {
      const all = [...TIES.map((k) => ({ see: k })), { see: 'overhand' }, ...TIES.map((k) => ({ need: k })), { pair: true }]
      order = choose(all, (q) => q.see ? 'see-' + q.see : q.need ? 'need-' + q.need : 'pair', 7)
    }
    if (key === 'rules') order = choose([...MEETINGS, 'tacks', 'same'].map((kind, n) => ({ kind, n })), (m) => m.kind, 6)
    if (key === 'quiz') order = choose(QUIZ, (q) => q[0], 6)
    if (key === 'radio' && !only) { if (!option) return tuneIn(); order = itemsOf(option); title.textContent = RADIO.find((l) => l.key === option).title }
    if (only) order = [only]
    show()
  }
  // What you missed on earlier days, from all the games at once. Seven at most, and the rest waits for the next round.
  function again(ids) {
    const list = ids.map(question).filter(Boolean).slice(0, 7); if (!list.length) return
    open(list[0].game, null, list[0].item, 'again'); mix = order = list
    title.textContent = 'One more time'; show()
  }
  const along = (n, of) => $('playWay').style.setProperty('--at', of ? n / of : 1)
  function clear() { stop(); stop = () => {}; art.replaceChildren(); keys.replaceChildren(); say.textContent = ''; say.classList.remove('no'); ask.textContent = ''; best = '' }
  function show() {
    clear(); waiting = true
    count.textContent = `${at + 1} of ${order.length}`; along(at, order.length)
    if (mix) game = mix[at].game
    ;({ parts, spot, rules, quiz, radio })[game](mix ? mix[at].item : order[at])
    box.scrollTop = 0
  }
  function answer(ok, item, text, label, miss = '') {
    if (!waiting) return
    waiting = false; delete art.firstElementChild?.dataset.press
    learn(item, ok); api.note?.(nameOf(game, mix ? mix[at].item : order[at]), ok, !!mix)
    if (ok) right++; else missed.push(label)
    api.hear?.(ok ? 'right' : 'wrong')
    // In words too, for whoever can't see the colors or listens to the screen.
    // Whether it was right comes first, in a color of its own. What there is to learn follows in plain ink.
    const lead = ok ? 'Right.' : best ? `Not this time. The answer is “${best}”.` : miss
    say.classList.remove('no'); say.replaceChildren(...(lead ? [el('span', { className: ok ? 'yes' : 'no', textContent: lead }), ' '] : []), text)
    const more = at + 1 < order.length; along(at + 1, order.length)
    const next = button(more ? 'Next' : 'See how you did', () => { at++; if (more) show(); else finish(right, order.length) }, 'main')
    keys.append(next); next.focus({ preventScroll: true })
    say.scrollIntoView({ block: 'nearest' })   // the smallest phones on their side don't show it all
    next.scrollIntoView?.({ block: 'nearest' })
  }
  // Two to four answers, as buttons. Marks the right one afterwards.
  function choices(list, good, then) {
    const row = el('div', { className: 'choices' })
    for (const [key, text] of list) row.append(button(text, (e) => {
      if (!waiting) return
      for (const b of row.children) { b.disabled = true; if (b.dataset.key === good) b.classList.add('right') }
      if (key !== good) e.currentTarget.classList.add('wrong')
      then(key === good)
    }))
    list.forEach(([key], i) => { row.children[i].dataset.key = key }); best = list.find(([key]) => key === good)[1]
    keys.append(row)
  }

  function finish(score, of, extra = '', after = null) {
    const was = mix; if (mix) { game = 'again'; mix = null }
    clear(); round[game] = (round[game] ?? 0) + 1
    const ms = Math.round(performance.now() - began), mate = api.rival(game); api.ended?.(game)
    count.textContent = ''; along(1, 1)
    ask.textContent = score === of ? 'All of them' : `${score} of ${of}`
    const got = api.save(game, score, of, ms), lines = [got > 0 ? `+${got} points.` : '', ...(api.won?.() ?? []), extra]
    if (missed.length) lines.push(`${api.who() ? 'These come back tomorrow' : 'Worth another look'}: ${[...new Set(missed)].join(', ')}`.replace(/([^?”])$/, '$1.'))
    if (mate) lines.push(game === 'tie' ? `${mate.name} has tied one today too.` : `${mate.name} got ${mate.score} of ${mate.of} today.`)
    lines.push(api.who() ? 'It’s in the log for today.' : 'Say whose phone this is at the top of the page, and it counts for the day.')
    art.append(el('div', { className: 'sum' }, ...lines.filter(Boolean).map((text) => el('p', { textContent: text }))))
    const rest = el('div', { className: 'row' }, button('Another game', chooseGame), ...(was && !api.left?.().length ? [] : [button('Done', () => box.close())]))
    const more = was ? api.left?.() ?? [] : [], main = after ?? (was ? more.length ? button(`${more.length} more`, () => again(more), 'main') : button('Done', () => box.close(), 'main') : button(game === 'radio' ? 'Another lesson' : 'Play again', () => open(game), 'main'))
    keys.append(main, rest); main.focus({ preventScroll: true })
  }
  function chooseKnot() {
    clear(); title.textContent = 'Tie a knot'; count.textContent = ''; along(1, 1); ask.textContent = 'Which knot?'
    keys.append(el('div', { className: 'pickgame' }, ...TIES.map((k) => button(KNOTS[k].name, () => tie(k)))))
  }
  function chooseGame() {
    clear(); title.textContent = 'Small games'; count.textContent = ''; along(1, 1); ask.textContent = 'What next?'
    keys.append(el('div', { className: 'pickgame' }, ...GAMES.map((g) => button(g.name, () => open(g.key)))))
  }

  /* Find the part */
  function parts({ set, key, name }) {
    const part = set.parts[key], svg = drawBoat(set)
    art.append(svg)
    if (name) {
      ask.textContent = 'What’s this called?'
      glow(svg, part, 'asked')
      const others = shuffle(Object.keys(set.parts).filter((k) => k !== key), Math.random).slice(0, 3)
      choices(shuffle([key, ...others], Math.random).map((k) => [k, set.parts[k].name]), key, (ok) => answer(ok, key, part.what, part.name.toLowerCase()))
      return
    }
    ask.textContent = `Tap the ${part.name.toLowerCase()}`
    let tries = 0
    const reveal = button('Show me', () => { if (waiting) { glow(svg, part, 'found'); reveal.remove(); answer(false, key, `The ${part.name.toLowerCase()} is lit up now. ${part.what}`, part.name.toLowerCase()) } }, 'link')
    keys.append(reveal)
    svg.addEventListener('pointerup', (e) => {
      if (!waiting) return
      choose(tapped(set.parts, key, ...toDrawing(svg, e.clientX, e.clientY)))
    })
    // From the keyboard the arrows go from part to part, top to bottom, and Enter picks the one that's lit.
    const row = Object.keys(set.parts).sort((a, b) => centerOf(set.parts[a])[1] - centerOf(set.parts[b])[1]); let on = -1
    svg.dataset.press = 'ArrowDown ArrowUp ArrowRight ArrowLeft Enter'; svg.dataset.does = 'Go from part to part, and pick one'
    svg.addEventListener('arrow', (e) => { if (!waiting) return; on = (on + (/Down|Right/.test(e.detail) ? 1 : on < 0 ? 0 : -1) + row.length) % row.length; glow(svg, set.parts[row[on]], 'aim') })
    svg.addEventListener('click', (e) => { if (e.detail === 0 && waiting && on >= 0) choose(row[on]) })
    function choose(hit) {
      if (!hit) return
      if (hit === key) { glow(svg, part, 'found'); reveal.remove(); answer(tries === 0, key, part.what, part.name.toLowerCase()); return }
      tries++
      glow(svg, set.parts[hit], 'other')
      say.classList.add('no'); say.textContent = `That’s the ${set.parts[hit].name.toLowerCase()}. ${tries > 1 ? 'Here it is.' : 'Try once more.'}`
      if (tries === 1) api.hear?.('wrong')
      if (tries > 1) { glow(svg, part, 'found'); reveal.remove(); answer(false, key, `The ${part.name.toLowerCase()} is lit up now. ${part.what}`, part.name.toLowerCase(), `That’s the ${set.parts[hit].name.toLowerCase()}.`) }
    }
  }

  /* Knots */
  const pal = () => colorsOf(box, ['ink', 'rope', 'ropeb', 'mark', 'wind', 'lay', 'wood', 'steel', 'panel'])
  function picture(key, turn = 0, label = '') {
    const c = el('canvas', { className: 'knot' })
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', label)
    // Drawn when it has its room, and again when a phone turns round.
    new ResizeObserver(() => requestAnimationFrame(() => { if (c.clientWidth && c.clientHeight) drawKnot(c, key, pal(), { turn, upright: !turn }) })).observe(c)
    return c
  }
  function spot(q) {
    if (q.see) {
      ask.textContent = 'Which knot is this?'
      art.append(picture(q.see, [0, 0, Math.PI / 2, -Math.PI / 2, Math.PI][Math.floor(Math.random() * 5)], 'A knot to name'))
      const others = shuffle([...TIES, 'overhand'].filter((k) => k !== q.see), Math.random).slice(0, 3)
      choices(shuffle([q.see, ...others], Math.random).map((k) => [k, KNOTS[k].name]), q.see, (ok) => answer(ok, 'see-' + q.see, KNOTS[q.see].why, KNOTS[q.see].name.toLowerCase()))
      return
    }
    const good = q.pair ? 'square' : q.need, all = q.pair ? ['square', 'granny'] : [good, ...shuffle(TIES.filter((k) => k !== good), Math.random).slice(0, 3)]
    ask.textContent = q.pair ? 'One is a square knot, one is a granny. Tap the square knot.' : `${KNOTS[good].job}. Which knot?`
    const row = el('div', { className: 'pictures' + (q.pair ? ' two' : '') })
    shuffle(all, Math.random).forEach((k, n) => {
      const b = button('', () => {
        if (!waiting) return
        for (const o of row.children) { o.disabled = true; if (o.dataset.key === good) o.classList.add('right'); o.append(el('span', { textContent: KNOTS[o.dataset.key].name })); o.setAttribute('aria-label', KNOTS[o.dataset.key].name) }
        if (k !== good) b.classList.add('wrong')
        answer(k === good, q.pair ? 'pair' : 'need-' + good, q.pair ? 'In a square knot both ends lie flat beside their own long parts. In a granny they stick out the other side.' : KNOTS[good].why, KNOTS[good].name.toLowerCase())
      })
      b.dataset.key = k; b.setAttribute('aria-label', `Picture ${n + 1}`)
      b.append(picture(k)); row.append(b)
    })
    art.append(row); best = KNOTS[good].name
  }

  // Tie it. First drag the end along the way. Then from memory: choose each move and watch it happen.
  function tie(key, memory = !!api.load('tied', {})[key]) {
    clear(); game = 'tie'; began = performance.now(); right = 0; missed = []; waiting = false
    const knot = build(key), c = el('canvas', { className: 'knot tie' }), colours = pal(), asked = knot.steps.filter((s) => s.pick).length
    let done = knot.step(knot.from), n = 0, view = null, held = false, goal = null, last = 0, live = true, clean = true
    title.textContent = knot.name
    art.append(c)
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${knot.name}, being tied`)
    const limit = () => knot.step(knot.steps[n].to)
    // Drawn again only when the rope or its room has changed.
    let drawn = ''
    const paint = () => { const now = [done, n, goal, c.clientWidth, c.clientHeight].join(); if (now === drawn) return; drawn = now; view = drawKnot(c, key, colours, { upright: true, upto: done, guide: !memory && goal === null && n < knot.steps.length ? limit() : 0 }) }
    function tick(now) {
      if (!live) return
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now
      if (goal !== null) {
        done = calm || quick ? goal : Math.min(goal, done + 46 * dt)
        if (done >= goal) { goal = null; n++; next() }
      }
      paint()
      requestAnimationFrame(tick)
    }
    stop = () => { live = false }
    function next() {
      keys.replaceChildren(); say.textContent = ''; say.classList.remove('no')
      if (n >= knot.steps.length) return tied()
      const step = knot.steps[n]
      count.textContent = `${n + 1} of ${knot.steps.length}`; along(n, knot.steps.length)
      if (!memory) {
        ask.textContent = step.say
        if (n === 0) say.textContent = matchMedia('(hover: hover) and (pointer: fine)').matches ? 'Drag the round handle along the dots, or hold the right arrow.' : 'Put a finger on the round handle and follow the dots.'
        keys.append(button('Do this bit for me', () => { goal = limit() }, 'link'))
        return
      }
      const how = button('Show me how first', () => tie(key, false), 'link')
      if (!step.pick) { ask.textContent = step.say; keys.append(how); goal = limit(); return }
      ask.textContent = 'What’s next?'; clean = true
      const row = el('div', { className: 'choices one' })
      for (const [i, text] of shuffle(step.pick.map((t, i) => [i, t]), Math.random)) row.append(button(text, (e) => {
        if (goal !== null) return
        if (i !== 0) { e.currentTarget.classList.add('wrong'); e.currentTarget.disabled = true; api.hear?.('wrong'); clean = false; say.classList.add('no'); say.textContent = 'Not that way. Try the other.'; return }
        if (clean) right++
        for (const b of row.children) b.disabled = true
        e.currentTarget.classList.add('right'); api.hear?.('right'); say.textContent = ''
        goal = limit()
      }))
      keys.append(row, how)
    }
    const far = () => { if (done >= limit() - 1.5) { done = limit(); n++; if (n < knot.steps.length) api.hear?.('step'); next() } }
    // Or hold the right arrow, and the end goes the same way.
    if (memory) c.style.cursor = 'auto'; else { c.dataset.press = 'ArrowRight'; c.dataset.does = 'Pull the end along' }
    c.addEventListener('arrow', () => { if (memory || goal !== null || n >= knot.steps.length) return; done = Math.min(limit(), done + 4); far() })
    // Follow the finger, a little ahead of the end, never past this step.
    function follow(e) {
      if (!held || memory || goal !== null || n >= knot.steps.length) return
      const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, reach = Math.max(34, view.fat * 1.5)
      let best = reach, to = done
      for (let i = Math.floor(done); i <= Math.min(limit(), done + 16); i++) { const p = view.at(i), d = Math.hypot(p[0] - x, p[1] - y) - (i - done) * 0.4; if (d < best) { best = d; to = i } }
      if (to > done) done = to
      far()
    }
    c.addEventListener('pointerdown', (e) => { const r = c.getBoundingClientRect(); if (Math.hypot(view.end[0] - (e.clientX - r.left), view.end[1] - (e.clientY - r.top)) < 72) { held = true; c.setPointerCapture(e.pointerId); follow(e) } })
    c.addEventListener('pointermove', follow)
    for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, () => { held = false })
    function tied() {
      done = knot.lines[0].length - 1
      if (!quick) api.hear?.(memory ? 'done' : 'right')
      const all = api.load('tied', {}); all[key] = (all[key] ?? 0) + 1; api.store('tied', all)
      if (!memory) {
        ask.textContent = 'That’s it'; count.textContent = ''; along(1, 1); say.textContent = knot.why
        const go = button('Now from memory', () => tie(key, true), 'main')
        keys.append(go, el('div', { className: 'row' }, button('Done', () => { finishTie(1, 1) })))
        go.focus({ preventScroll: true }); return
      }
      finishTie(right, asked)
    }
    function finishTie(score, of) {
      const following = TIES[(TIES.indexOf(key) + 1) % TIES.length]
      finish(score, of, `${knot.name}. ${knot.why} Now tie it with real rope.`, button(`Next: ${KNOTS[following].name.toLowerCase()}`, () => { game = 'tie'; tie(following) }, 'main'))
      if (!memory) ask.textContent = 'Tied'
      keys.querySelector('.row').prepend(button('Another knot', chooseKnot))
    }
    next(); requestAnimationFrame(tick)
  }

  /* Who gives way? */
  function rules(q) {
    const random = !(round.rules ?? 0) && !api.played('rules') ? api.seeded(api.today() + 'meet' + q.n) : Math.random
    const boats = meet(q.kind, random), [good, why] = givesWay(...boats), turn = at < 3 ? 0 : Math.round(random() * 7) * 45
    const NS = 'http://www.w3.org/2000/svg', make = (tag, attrs, ...kids) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); n.append(...kids); return n }
    const svg = make('svg', { viewBox: '-190 -190 380 380', class: 'meet', role: 'img', 'aria-label': 'Two boats seen from above' })
    const all = make('g', { transform: `rotate(${turn})` })
    if (boats.some((b) => b.sail)) {
      all.append(make('path', { class: 'gust', d: 'M0 -184V-150M-9 -161L0 -148L9 -161' }))
      const label = make('text', { class: 'label', x: 34, y: -161, 'text-anchor': 'middle', transform: `rotate(${-turn} 34 -166)` }, 'Wind'); all.append(label)
    }
    for (const b of boats) {
      const g = make('g', { transform: `translate(${b.x.toFixed(1)} ${(-b.y).toFixed(1)}) rotate(${b.h.toFixed(1)})`, class: 'craft ' + b.name })
      const long = b.fast ? 92 : 56
      g.append(make('path', { class: 'way', d: `M0 -34V${-34 - long}M-6 ${-24 - long}L0 ${-36 - long}L6 ${-24 - long}` }))
      if (b.sail) {
        const off = Math.abs(((b.h % 360) + 540) % 360 - 180), boom = Math.max(10, Math.min(80, (off - 38) * 0.6)), side = tackOf(b) === 'starboard' ? 1 : -1
        g.append(make('path', { class: 'body', d: 'M0 -32C14 -14 13 12 8 30H-8C-13 12 -14 -14 0 -32Z' }))
        for (const cls of ['boom edge', 'boom']) g.append(make('path', { class: cls, d: `M0 -8Q${side * -7} 14 0 32`, transform: `rotate(${side * boom} 0 -8)` }))
      } else {
        g.append(make('path', { class: 'body', d: 'M0 -32C16 -16 14 10 13 30H-13C-14 10 -16 -16 0 -32Z' }), make('path', { class: 'glass', d: 'M-8 -6Q0 -14 8 -6L7 14H-7Z' }), make('path', { class: 'wash', d: 'M-9 34Q-6 42 -9 50M0 34Q3 42 0 50M9 34Q12 42 9 50' }))
      }
      all.append(g)
    }
    svg.append(all); art.append(svg)
    const quick = boats.find((b) => b.fast)
    ask.textContent = quick ? `The ${quick.name} boat is faster. Who gives way?` : 'Who gives way?'
    const kinds = boats.map((b) => b.sail ? 'sailboat' : 'powerboat')
    choices([['0', `Orange ${kinds[0]}`], ['1', `Blue ${kinds[1]}`], ['both', 'Both turn']], String(good), (ok) => answer(ok, q.kind, why, { tacks: 'opposite tacks', same: 'same tack', over: 'overtaking', power: 'sail and power', cross: 'powerboats crossing', head: 'powerboats head-on' }[q.kind]))
  }

  /* Quick quiz */
  function quiz([q, list, why]) {
    ask.textContent = q
    choices(shuffle(list.map((t, i) => [String(i), t]), Math.random), '0', (ok) => answer(ok, q, why, `“${q}”`))
    keys.firstChild.classList.add('one')
  }

  /* On the radio: four short lessons. When you use it at all comes first, and then the next one is on top, and the rest stand beside it. */
  const linked = (list) => list.flatMap(([text, href], i) => [i ? i === list.length - 1 ? ' and ' : ', ' : '', el('a', { href, target: '_blank', rel: 'noopener', textContent: text })])
  $('realRadioRules').append(...COUNTRIES.map(([name, what, href]) => el('section', {}, el('h3', { textContent: name }), el('p', {}, `${what} `, el('a', { href, target: '_blank', rel: 'noopener', textContent: `The rules in ${name === 'Norway' ? '' : 'the '}${name}` })))), el('p', { textContent: 'Anywhere else, ask before you go. In real danger, call for help with whatever you have.' }))
  $('realRadioFrom').append(el('h3', { textContent: 'Learn it for real' }), el('p', {}, 'A game is a start. ', ...linked(COURSES), ' have courses.'), el('h3', { textContent: 'Where this comes from' }), el('p', {}, 'The lessons follow ', ...linked(SOURCES), '. Checked on December 31, 2026.'))
  $('realRadioClose').onclick = () => $('realRadio').close()
  function tuneIn() {
    const fresh = !Object.keys(skills()).some((k) => k.startsWith('radio:')), next = fresh ? RADIO[0] : RADIO[(dayNumber(api.today()) + (round.radio ?? 0)) % RADIO.length], some = (l) => button(l === next ? 'Start' : l.title, () => open('radio', l.key), l === next ? 'main' : '')
    count.textContent = ''; along(1, 1); ask.textContent = next.title
    art.append(el('div', { className: 'sum' }, el('p', { textContent: next.idea }), el('p', { className: 'small', textContent: 'This is practice. Nothing here is sent on a real radio.' })))
    keys.append(some(next), el('div', { className: 'pickgame pair' }, ...RADIO.filter((l) => l !== next).map(some), button('Using a real radio', () => $('realRadio').showModal())))
    keys.firstChild.focus({ preventScroll: true })
  }
  function radio(q) {
    ask.textContent = q.ask
    if (!q.lines) { choices(q.fixed ? q.fixed.map((t) => [t === q.list[0] ? '0' : t, t]) : shuffle(q.list.map((t, i) => [String(i), t]), Math.random), '0', (ok) => answer(ok, q.id, q.why, `“${q.ask}”`)); if (!q.fixed) keys.firstChild.classList.add('one'); return }
    // A call, line by line. What has been said stays on the screen, and you pick what comes next.
    const list = el('ol', { className: 'talk' }), put = ({ by, text }) => { list.append(el('li', { className: by, textContent: text })); settle() }
    // Always at the last line, also when the room for it changes. What went before is a swipe away.
    const settle = () => { list.scrollTop = list.scrollHeight; list.classList.toggle('more', list.scrollTop > 0) }, room = new ResizeObserver(settle)
    list.onscroll = () => list.classList.toggle('more', list.scrollTop > 0); list.tabIndex = 0; list.ariaLabel = 'The call so far'
    let line = 0, slips = 0; art.append(list); room.observe(list); stop = () => room.disconnect()
    const go = () => {
      while (q.lines[line]?.by === 'they') put(q.lines[line++])
      keys.replaceChildren()
      if (line >= q.lines.length) return answer(slips < 2, q.id, q.why, q.name, `${slips} slips on the way.`)
      const row = el('div', { className: 'choices one' }), right = q.lines[line].text
      for (const text of shuffle(nextOf(q.lines, line), Math.random)) {
        const b = button(text, () => {
          if (!waiting || b.disabled) return
          if (text === right) { say.classList.remove('no'); say.textContent = ''; put(q.lines[line++]); return go() }
          slips++; b.disabled = true; b.classList.add('wrong'); api.hear?.('wrong')
          say.classList.add('no'); say.textContent = q.lines.some((l, i) => i > line && l.text === text) ? 'That comes later.' : 'That’s not how it’s said.'
        })
        if (text === right) b.dataset.key = '0'; row.append(b)
      }
      keys.append(row)
    }
    go()
  }

  $('playClose').onclick = () => box.close()
  box.addEventListener('close', () => { if (box.open) return; stop(); stop = () => {}; api.closed() })
  // For the walk through everything in walk.js: each question by itself, and a way to answer it.
  const tour = () => {
    quick = true
    const at0 = ({ shape: s }) => s.spot ? s.spot : s.poly ? centerOf({ shape: s }) : s.line[0].map((v, i) => (v + s.line[1][i]) / 2)
    const items = {
      parts: SETS.flatMap((set) => Object.keys(set.parts).flatMap((key) => [false, true].map((name) => ({ set, key, name })))),
      spot: [...[...TIES, 'overhand'].map((see) => ({ see })), ...TIES.map((need) => ({ need })), { pair: true }],
      rules: [...MEETINGS, 'tacks', 'same'].map((kind, n) => ({ kind, n })), quiz: QUIZ, radio: RADIO.flatMap((l) => itemsOf(l.key)),
    }
    const label = (key, i) => key === 'parts' ? `${i.key}${i.name ? ' to name' : ''}` : key === 'spot' ? i.see ?? i.need ?? 'pair' : key === 'rules' ? i.kind + i.n : key === 'radio' ? i.id : i[0]
    return {
      open: (key, option) => open(key, option), again, radio: RADIO.map((l) => l.key), tie: (key, memory) => { open('tie', key); tie(key, memory) },
      games: () => Object.entries(items).flatMap(([key, list]) => list.map((item) => ({ key, item, id: nameOf(key, item), name: label(key, item), go: () => open(key, null, item) }))),
      /** Taps one part when another is asked for, and says what was lit up and what should have been. Null for the other questions. */
      miss(item) {
        const svg = art.querySelector('svg.boat'); if (!svg || item.name || !waiting) return null
        const { set, key } = item, m = svg.getScreenCTM(), finger = toDrawing(svg, 0, 0)[2], other = Object.keys(set.parts).find((k) => { const [x, y] = at0(set.parts[k]); return k !== key && tapped(set.parts, key, x, y, finger) === k }), [x, y] = at0(set.parts[other])
        svg.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: m.a * x + m.e, clientY: m.d * y + m.f }))
        return { svg, at: [m.a * x + m.e, m.d * y + m.f], lit: [...svg.querySelectorAll('.glow *')], says: say.textContent, name: set.parts[other].name.toLowerCase() }
      },
      // Presses a wrong answer, or the right one. False when there is nothing to answer.
      answer(item, wrong) {
        if (!waiting) return false
        const talk = game === 'radio' && (mix ? mix[at].item : order[at]).lines
        if (talk) {   // a call: say it line by line, with two slips when it has to go wrong
          for (let i = 0, slips = wrong ? 2 : 0; waiting && i < 40; i++) { const row = [...keys.querySelectorAll('.choices button:not(:disabled)')], no = slips && row.find((b) => b.dataset.key !== '0'); if (no) slips--; (no || row.find((b) => b.dataset.key === '0')).click() }
          return !waiting
        }
        const list = [...art.querySelectorAll('.pictures button'), ...keys.querySelectorAll('.choices button')]
        if (!list.length) { // a part to tap on the drawing: tap other parts until it says where, or tap the part itself
          const { set, key } = mix ? mix[at].item : order[at], svg = art.querySelector('svg'), m = svg.getScreenCTM(), finger = toDrawing(svg, 0, 0)[2]
          for (let turn = 0; turn < 2 && waiting; turn++) search: for (let y = 6; y < 500; y += 7) for (let x = 6; x < 400; x += 7) {
            const hit = tapped(set.parts, key, x, y, finger); if (!hit || (hit === key) === wrong) continue
            svg.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: m.a * x + m.e, clientY: m.d * y + m.f })); break search
          }
          return !waiting
        }
        const good = mix ? mix[at].item : order[at], isRight = game === 'quiz' || game === 'radio' ? '0' : game === 'parts' ? good.key : game === 'spot' ? good.see ?? good.need ?? 'square' : null
        if (isRight !== null) list.find((b) => (b.dataset.key === isRight) !== wrong).click()
        else list[wrong ? list.length - 1 : 0].click()   // who gives way: any answer shows the same two lines
        return !waiting
      },
    }
  }
  return { open, again, tour }
}
