// The app in frames of any size, side by side. Only on a preview.
//   ?s=402x874,667x375        sizes, or c=402x874!steps~667x375!steps to give each its own steps
//   states=1                  what each screen says when a service is slow, fails, is empty or old (states.js)
//   worst=1                   the least kind data that's still real: one letter, one knot, a year of sailing (worst.js)
//   &do=click:%23start|wait:900   steps: click, game, done, wait, scroll, open, show, set, text, box
//   &check=1                  run the layout check first       &st=62   pretend there's a clock at the top, as on an iPhone
//   &ls.who="knut"            what the phone remembers         &theme=dark  &scale=.5  &css=…  &page=?check  &water=1 a stand-in for 3D
const q = new URLSearchParams(location.search), out = document.getElementById('out'), wait = (ms) => new Promise((r) => setTimeout(r, ms)), lines = [], k = +(q.get('scale') ?? 1)
const say = (t) => { lines.push(t); out.textContent = lines.join('\n') }
if (q.has('states')) await import('./states.js').then((m) => m.states(say))
if (q.has('worst')) await import('./worst.js').then((m) => m.worst(say))
if (!q.has('keep')) localStorage.clear()
for (const [n, v] of q) if (n.startsWith('ls.')) localStorage.setItem('daily-sail-' + n.slice(3), v)
const cases = q.has('states') || q.has('worst') ? [] : q.get('c') ? q.get('c').split('~').map((x) => x.split('!')) : (q.get('s') ?? '402x874').split(',').map((x) => [x, q.get('do') ?? ''])
await Promise.all(cases.map(async ([size, steps = '']) => {
  const [w, h] = size.split('x').map(Number), box = document.createElement('div'), f = document.createElement('iframe'); f.inert = true
  box.style.cssText = `width:${w * k}px;height:${h * k}px;overflow:hidden`; f.style.cssText = `width:${w}px;height:${h}px;transform:scale(${k});transform-origin:0 0`
  f.src = '/' + (q.get('page') ?? (q.has('walk') || q.has('app') ? '?check=walk,water' : null) ?? (steps.includes('game:') ? '?check=open' : q.has('water') ? '?check=water' : '')); box.attachShadow({ mode: 'closed' }).append(f); document.getElementById('w').append(box); await new Promise((r) => { f.onload = r })
  const W = f.contentWindow, D = f.contentDocument, R = D.documentElement, up = h > w
  W.addEventListener('error', (e) => say(size + ' error ' + e.message))
  const s = D.createElement('style')
  s.textContent = 'html{scrollbar-width:none}' + (q.get('css') ?? '') + (q.get('st') ? up ? `:root{--st:${q.get('st')}px!important;--sb:34px!important;--air:43px!important}` : ':root{--sl:62px!important;--sr:62px!important;--sb:21px!important}' : '')
  D.head.append(s)
  if (q.get('theme')) R.dataset.theme = q.get('theme')
  await wait(900); await D.fonts.ready
  if (q.has('app') && !q.has('walk')) { while (!W.walkCheck) await wait(50); W.walkCheck.installed(true); if (q.has('text')) W.walkCheck.larger(+q.get('text')); await wait(300) }
  if (q.get('check')) { const r = W.layoutCheck(); say(`${r.size}: ${r.states} states, ${r.failures.length} failures`); for (const x of r.failures.slice(0, +(q.get('n') ?? 12))) say('   ' + x) }
  // &walk=1 opens and answers everything. walk=done,games takes only those parts. &app=1 as on the Home Screen, &text=1.3 larger letters.
  if (q.has('walk')) {
    for (let i = 0; i < 100 && !(W.walkCheck && W.tour); i++) await wait(100)
    if (q.has('app')) W.walkCheck.installed(true); if (q.has('text')) W.walkCheck.larger(+q.get('text'))
    f.inert = false; await wait(1200)
    try { const r = await W.walkCheck.walk({ only: q.get('walk') === '1' ? '' : q.get('walk'), n: +(q.get('n') ?? 12) }); say(`${r.size}: ${r.places} places, ${r.panels} panels, ${r.questions} questions, ${r.wrong} wrong answers, ${r.count} failures`); for (const x of r.failures) say('   ' + x) } catch (e) { say(size + ' walk stopped: ' + e.stack) }
  }
  for (const step of steps.split('|').filter(Boolean)) {
    const [kind, ...r] = step.split(':'), v = r.join(':'), one = () => D.querySelector(v)
    try {
      if (kind === 'click') one().click()
      else if (kind === 'tour') { const [name, ...a] = v.split(','); W.tour[name](...a.map((x) => /^\d+$/.test(x) ? +x : x)) }   // with app=1: tour:done,steer,0
      else if (kind === 'visit') { await W.tour.visit(...v.split(',')); say(size + ' ' + v) }   // visit:lat,lon,name,wind
      else if (kind === 'trace') { const { robot } = await import('./harbor-robot.js'); say(W.tour.trial(robot, 9, +v)[0]) }   // trace:wind from
      else if (kind === 'map') { const p = W.tour.port(), g = p.grid, m = +v || 6, [sx, sy] = p.at; say(p.widths.join(' ')); for (let j = g.n - 1; j >= 0; j -= 2 * m) say([...Array(Math.floor(g.n / m))].map((_, i) => { const f = g.far[j * g.n + i * m]; return Math.hypot(g.X(i * m) - sx, g.X(j) - sy) < 6 * m ? '@' : f === 0 ? '#' : f < 9 ? '+' : f < 30 ? '.' : ' ' }).join('')) }   // map:cells to a letter
      else if (kind === 'robot') { const { robot } = await import('./harbor-robot.js'); for (const l of W.tour.trial(robot, +v || 9)) say('   ' + l) }
      else if (kind === 'person') { const { person } = await import('./harbor-person.js'); for (const l of W.tour.people(person, +v || 9)) say('   ' + l) }   // eight winds, two clumsy hands each
      else if (kind === 'game') W.openGame(...v.split(','))
      else if (kind === 'done') { for (const id of ['menu', 'paused', 'done']) D.getElementById(id).hidden = id !== 'done'; D.getElementById('stage').dataset.state = 'done'; for (const [id, t] of [['result', 'You made it round'], ['line', '4:12, against 3:40 to beat.'], ['next', 'Next: trim on every point of sail']]) D.getElementById(id).textContent = t; for (const id of ['next', 'again']) D.getElementById(id).hidden = false }
      else if (kind === 'wait') await wait(+v)
      else if (kind === 'scroll') W.scrollTo(0, +v || one().getBoundingClientRect().top + W.scrollY)
      else if (kind === 'open') one().open = true
      else if (kind === 'show') one().hidden = false
      else if (kind === 'set') { const [sel, val] = v.split('='), e = D.querySelector(sel); e.value = val; e.dispatchEvent(new W.Event('input', { bubbles: true })); e.dispatchEvent(new W.Event('change', { bubbles: true })) }
      else if (kind === 'text') say(size + ' ' + [...D.querySelectorAll(v)].map((e) => e.textContent.trim()).join(' | '))
      else if (kind === 'box') say(size + ' ' + [...D.querySelectorAll(v)].map((e) => { const b = e.getBoundingClientRect(); return `${e.id || e.className}: ${[b.left, b.top, b.right, b.bottom].map(Math.round)}` }).join(' | '))
    } catch (e) { say(size + ' ' + step + ' ' + e.message) }
    await wait(150)
  }
}))
say('done')
