// The app with the least kind data that's still real: one letter, one knot, names from all over, a year of sailing. The idea and
// some of the values are Emil Kowalski's (break-ui, MIT, see THIRD-PARTY.md in .claude/skills/product-design). The rules: worst-data.md
// there. Opened with /bench?worst=1 on a preview, and by GitHub on every pull request (tools/walk.mjs).
// The data goes in where the real data does, through the server's answers and what the phone remembers. Never by changing the page.
import { phone, windOf } from './states.js'
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), SIZES = ['320x568', '402x874', '1280x800']
const day = (back) => new Date(Date.now() - back * 864e5).toISOString().slice(0, 10), code = (i) => 's' + String(1234567 + i)
const NAMES = ['J', 'Đặng', '王秀英', 'نور', 'Aleksandra', 'O’Brien-Ó', 'Guðmundsdóttir', 'dana'], people = (n) => Object.fromEntries(NAMES.slice(0, n).map((name, i) => [code(i), name]))
const laps = (ids, days) => Array.from({ length: days }, (_, d) => ids.map((who) => [`${day(d)}-lap-${who}`, { kind: 'lap', who, date: day(d), ms: 214000 + d * 137, pennants: 1 + d % 3 }])).flat()
const crew = (n, days) => ({ kept: { crew: code(0), who: code(0), names: people(n) }, answers: { wind: () => windOf(), log: () => ({ rev: 1, changes: laps(Object.keys(people(n)), days).map(([id, entry]) => ({ id, entry })), names: people(n), start: [] }), me: () => ({ who: code(0), names: people(n), passkeys: 1 }) } })
const place = (name, where = '') => ({ name, where, country: 'GB', lat: 54.4, lon: 10.2 })
const real = (p) => p.tap('#mode-real'), more = async (p) => { real(p); await wait(500); p.$('#more').open = true }, at = (now) => ({ answers: { wind: () => windOf(0, now) } })
const search = async (p) => { real(p); p.tap('#whereGo'); p.type('#whereName', 'Springfield'); p.$('#whereForm').requestSubmit(); await wait(500) }, found = (...places) => ({ answers: { wind: () => windOf(), find: () => ({ places }) } })
const harbors = (n) => ({ answers: { wind: () => windOf(), harbors: () => ({ harbors: Array.from({ length: n }, (_, i) => ({ name: 'Marina', lat: 37.9 + i / 100, lon: -122.36 })) }) } })

// [what it is, the phone, what a person does, which screen to look at, and for a known gap its name in gaps.md]
const CASES = [
  ['no wind at all', at({ kn: 0, gust: 0 }), more, 'body'],
  ['one knot, one mile to see', at({ kn: 1, gust: 1, miles: 1, words: 'Fog' }), more, 'body', 'one-knot'],
  ['a storm', at({ kn: 63, gust: 88, miles: 0.2, words: 'Thunderstorms with heavy rain and hail' }), more, 'body'],
  ['one town found', found(place('Å', 'Nordland, Norway')), search, '#where'],
  ['six towns with one name', found(...['Illinois', 'Massachusetts', 'Missouri', 'Ohio', 'Oregon', 'Vermont'].map((w) => place('Springfield', w + ', United States'))), search, '#where'],
  ['towns from all over', found(place('Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch', 'Wales, United Kingdom'), place('Thành phố Hồ Chí Minh', 'Việt Nam'), place('الإسكندرية', 'مصر'), place('横浜市', '神奈川県, 日本'), place('Saint-Rémy-en-Bouzemont-Saint-Genest-et-Isson', 'Grand Est, France')), search, '#where'],
  ['one harbor', harbors(1), async (p) => { real(p); await wait(300); p.tap('#toHarbor input'); await wait(500) }, '#havens'],
  ['twelve harbors with one name', harbors(12), async (p) => { real(p); await wait(300); p.tap('#toHarbor input'); await wait(500) }, '#havens'],
  ['a crew of one, first day', crew(1, 1), () => {}, 'body'],
  ['a crew of eight, a year of sailing', crew(8, 365), () => {}, 'body'],
  ['a crew of eight, a year of sailing: points', crew(8, 365), (p) => p.tap('#tally'), '#points'],
  ['a crew of eight: who’s in it', crew(8, 1), (p) => p.tap('#crewOpen'), '#crewBox'],
]
// Words that only a computer would say, and one of something that's said as many.
const WRONG = /NaN|undefined|\bnull\b|\[object|\uFFFD|&\w+;|(?<![\d.,:/-])1 (knots|miles|meters|feet|inches|points|days|minutes|boats|harbors|entries|times|lessons|marks|people)\b/
export async function worst(say) {
  const bad = [], gaps = new Set(), open = new Set()
  for (const size of SIZES) for (const [name, set, run, where, gap] of CASES) {
    const here = `${name}, ${size}`; let found = []
    try {
      const p = await phone({ ...set, size }); p.frame.inert = false
      const eyes = p.D.createElement('script'); eyes.type = 'module'; eyes.src = '/look.js'; p.D.head.append(eyes); for (let i = 0; i < 100 && !p.W.looked; i++) await wait(50)
      await run(p); await wait(500); const root = p.$(where), text = root.innerText.replace(/\s+/g, ' ')
      for (const m of text.matchAll(new RegExp(WRONG, 'g'))) found.push(`says “${text.slice(Math.max(0, m.index - 20), m.index + 30)}”`)
      if (gap) { if (found.length) { if (!gaps.has(gap)) say(`   known gap (${gap}): ${name}: ${found.join(', ')}`); gaps.add(gap) } else open.add(gap); found = [] }
      found.push(...p.W.looked(here, root).map((x) => x.replace(here + ': ', '')))
      if (!p.W.looked) found.push('nobody looked')
    } catch (e) { found.push(String(e?.message ?? e)) }
    for (const x of found) bad.push(`${here}: ${x}`)
  }
  for (const gap of open) if (!gaps.has(gap)) bad.push(`this gap is closed. Take “${gap}” off the list in gaps.md, and its name here`)
  localStorage.clear(); document.getElementById('w').replaceChildren()
  say(`${CASES.length} unkind cases at ${SIZES.length} sizes, ${gaps.size} known gaps, ${bad.length} failures`); for (const b of bad) say('   ' + b)
}
