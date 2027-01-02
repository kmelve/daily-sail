// One call by itself, for looking at it: /radio?q=when-5&at=3&theme=dark goes three steps into it. Nothing is saved here.
import { createGames, question } from '/games.js'
import { createSound } from '/sound.js'
const p = new URLSearchParams(location.search), sound = createSound({ on: true }), kept = {}
if (p.has('theme')) document.documentElement.dataset.theme = p.get('theme')
const games = createGames({ today: () => '2027-01-02', who: () => null, played: () => false, rival: () => null, save: () => 0, seeded: () => Math.random, load: (k, d) => kept[k] ?? d, store: (k, v) => { kept[k] = v }, closed: () => location.assign('/'), hear: (n) => sound.play(n), air: sound.air })
let wrong = ''; addEventListener('error', (e) => { wrong = e.message }); addEventListener('unhandledrejection', (e) => { wrong = String(e.reason) })
setInterval(() => { document.title = `Sound: ${sound.state()}, ${sound.air.state()}${wrong && ', ' + wrong}` }, 500)
const id = 'radio:' + (p.get('q') ?? 'when-5'), steps = +(p.get('at') ?? 0)
if (!steps) games.open('radio', null, question(id)?.item)
else { const t = games.tour(); t.games().find((g) => g.id === id)?.go(); for (let i = 0; i < steps; i++) t.step(p.has('wrong')); t.slow() }
