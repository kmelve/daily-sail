import * as S from './sim.js'
import { weatherAt, weatherOf } from './weather.js'
import { createChart, createDial, palette } from './chart.js'
import { LESSONS, GROUPS, lessonOf, makeLesson, wander } from './lessons.js'
import * as C from './conditions.js'
import { layoutCheck, viewCheck } from './layout-check.js'
import { skyFor, crossing, lit } from './sky.js'
import { drawWater, tideDay, letters } from './start.js'
import { worldAt, pieceOf, roughly } from './world.js'
import { spotFor, blocked, compassWord, showing, HOME, ORIGIN, MAINLAND, BROOKS, FLATS, WALL, PIER, CHANNEL, NAMES as PLACES } from './geo.js'
import { heightOf, heightWord, SEA, seaOf } from './sea.js'
import { createMini } from './mini.js'
import { createGames, GAMES, gameOfDay, knotOfDay, question, TIES } from './games.js'
import { KNOTS } from './knots.js'
import * as T from './traffic.js'
import { calls, nameFor, reply, talk } from './radio.js'
import { FLEET } from './fleet.js'
import { between, CIRCLE, owe } from './contact.js'
import { stretch, lengthOf, milesOf, better } from './routes.js'
import { cleanHarbor, openHarbor, makeHarbor, pilot, SAY, helpFor, takeHelp } from './harbor.js'
import { createSound } from './sound.js'
import { createAround, nearLand, needed } from './around.js'
import { createSeas } from './seas.js'
import { DARK, TAKES } from './turning.js'
import * as Runs from './runs.js'
import * as Dare from './dare.js'
import { lapFile } from './lapcard.js'
import { createKeys, HOLD, LIST, plain, PRESS } from './keys.js'
import * as P from './points.js'
import * as Rk from './ranks.js'
import { flag } from './flags.js'
import { aName, everyone, nameOf, NOT_A_NAME, setNames, todayLine } from './people.js'
import * as Pel from './pelican.js'
import { MEANS, pieces, glued } from './words.js'
import { createEdges } from './edges.js'
import { createScreens } from './screens.js'
import { byDay, catchUp, due, headline } from './news.js'
import * as A from './again.js'
import { ideasFor, IDEAS, KINDS, LONGER, QUESTIONS } from './ideas.js'
import { GOOD, OUT } from './places.js'
import { QUIZ } from './quiz.js'
import * as Ask from './ask.js'
import { createGaze } from './gaze.js'
import { createGauges } from './gauges.js'
import { gapWord, lapSplits, parSplits, SHOWN } from './gap.js'
import { createLines } from './lines.js'
import * as Past from './past.js'
import * as Own from './own.js'
import * as L from './live.js'
import { best } from './keep.js'

const $ = (id) => document.getElementById(id)
const el = (tag, props = {}, ...kids) => {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...kids)
  return node
}
// ?check on the address runs the checks. ?check=walk goes through everything and saves nothing.
const asks = new URLSearchParams(location.search).get('check'), walks = !!asks?.includes('walk')
const store = {
  get(key, or) { try { return JSON.parse(localStorage.getItem('daily-sail-' + key)) ?? or } catch { return or } },
  set(key, value) { if (!walks) try { localStorage.setItem('daily-sail-' + key, JSON.stringify(value)) } catch { /* private window */ } },
}
// The same files run as a page in Claude and as an app of their own. The app brings its own log and wind.
const app = window.dailySail ?? null, bridge = app ?? window.claude
setNames(app?.names)
const small = matchMedia('(pointer: coarse)').matches || innerWidth < 720, born = performance.now()
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches

const pad = (n) => String(n).padStart(2, '0')
const dayOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const shift = (date, n) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10)
}
const clockText = (t) => `${Math.floor(t / 60)}:${pad(Math.floor(t % 60))}`

// Nobody is asked who they are. A phone that's signed in knows, and any other one keeps a log of its own, as "me".
let who = store.get('who', null) ?? 'me', place = store.get('place', null), course, par, stageCourse = null
let pretend = null   // on a preview another day can be tried, see bench/days.html
const dayNow = () => pretend ?? dayOf(new Date())
let today = dayNow()
let mode = store.get('mode', null), lessonKey = null, forecast = store.get('forecast', null), hourAt = 0, call = null, getting = false, windNote = '', mcp = null
/* What to sail: a lesson, today's course, or today's real wind and water. */
const people = () => who === 'me' ? ['me'] : ['both', ...everyone(entries(), who)]
const doneLessons = () => new Set(entries().filter((e) => e.kind === 'lesson' && (e.who === who || e.who === 'both')).map((e) => e.lesson ?? ['steer', 'trim', 'tack'][e.level - 2]))
const nextLesson = (after) => {
  const back = dueLessons().find((k) => k !== after); if (back) return back
  const done = doneLessons(), from = after ? LESSONS.findIndex((l) => l.key === after) + 1 : 0
  return ([...LESSONS.slice(from), ...LESSONS].find((l) => !done.has(l.key)) ?? LESSONS[from % LESSONS.length]).key
}
const canRace = () => !!app?.race && app.canRace
const modeNow = () => mode === 'race' && !canRace() ? 'daily' : mode ?? 'learn'
// What stands on the screen, and what of it is yours. The rest of it the crew has for now.
const stands = (what) => stage.dataset.shows.split(' ').includes(what), shows = (what) => stands(what) && !(stage.dataset.rests ?? '').split(' ').includes(what)
/* Realistic can be somewhere else than Richmond: { name, lat, lon, world, f, zone, metric }. The daily course and the lessons stay home. */
let there = null
const herePlace = () => there?.world.here ?? HOME
/* Or on a day that has been: { day, f } with that day's wind, and { sail } when it's one of your own sails again. Right now is null, also after the app is opened anew. */
let past = null
/* Or in weather you set yourself, as own.js has it. It lasts three hours, also when the app is opened anew, and the forecast waits behind it. */
let yours = Own.cleanOwn(store.get('yours', null), Date.now())
const setYours = (o) => { yours = o; store.set('yours', o) }
const heard = () => past ? past.f : there ? there.f : forecast
const told = () => C.fresh(heard(), Date.now()) ? heard() : C.usual(Date.now(), S.windFrom(today, S.seeded(today + 'wind')))
const wind0 = () => past ? past.f : yours ? { ...heard(), source: 'hand', at: yours.at, hours: [Own.hourOf(yours, Date.now(), herePlace())], alerts: null } : told()
const hours = () => { if (past) return past.f.hours; const f = wind0(), left = C.ahead(f, Date.now()); return left.length ? left : [f.hours.at(-1)] }
// Realistic, on open water or into the harbor you picked. The date shuffles the marks and the gusts.
let haven = null
const seed = () => past?.sail?.seed ?? past?.day ?? today, placed = () => there && past ? { ...there, f: past.f } : there
const realCourse = (i = Math.min(hourAt, hours().length - 1)) => (haven && makeHarbor(hours()[i], seed(), placed(), haven)) || stretch(C.makeReal(hours()[i], seed(), placed()), options.far)
// The weather you see is the forecast's: for the hour you picked, and from one hour over into the next when it's right now. Everything else, the first screen too, has a fair day.
const boatToMeet = () => null   // another boat to look at (bench/try-boats.js)
const weatherFor = (c) => !c?.real || 'opening' in stage.dataset ? null : hourAt || past || yours ? weatherOf(c.hour) : weatherAt(wind0().hours, Date.now())
function setCourse() {
  const what = who ? modeNow() : 'daily'
  if (touring) course = makeLesson('controls', spotFor)
  else if (what === 'learn') course = makeLesson(lessonKey ??= nextLesson(), spotFor)
  else if (what === 'real') course = realCourse()
  else course = S.makeCourse(dared()?.date ?? today)
  course.spot ??= spotFor(course.key, course.from)
  const { spot } = course
  course.blocked = (x, z) => blocked(spot, x, z)
  course.sky = skyOf(course)
  course.green = [12, 1, 2, 3, 4, 5].includes(+(course.real && past ? past.day : today).slice(5, 7))
  if (course.steps && course.group === 0) stage.dataset.first = ''; else delete stage.dataset.first
  for (const is of ['tour', 'plain']) stage.toggleAttribute('data-' + is, !!course[is]); if (!course.tour) delete stage.dataset.lit
  showControls()
  par = course.steps ? 0 : course.berth?.par ?? (course.far && course.par || S.parFor(course))
}
// The light of the hour: now for the daily course, the hour you picked for Realistic. Lessons have daylight, but for the one about lights.
function skyOf(c) {
  if (c.night) return skyFor(Date.UTC(2026, 11, 30, 5), HOME, c.from)
  if (c.steps || options.daylight || dared()) return null   // a dare is in daylight, whenever they open it
  return skyFor(c.real && (hourAt || past || yours) ? c.hour.sun ?? c.hour.t : Date.now(), c.real ? herePlace() : HOME, c.from)
}
function showControls() {
  const rests = course.tour ? course.shows.filter((c) => !course.steps[Math.max(0, tourAt)].mine.includes(c)) : course.rests ?? []
  stage.dataset.shows = (course.shows?.concat(course.tour ? [] : rests) ?? ['call', 'sheet', ...(course.real || course.twist && course.strong ? ['reef'] : []), ...(options.two ? ['both'] : [])]).join(' ')
  nameSheet(); if (rests.length) stage.dataset.rests = rests.join(' '); else delete stage.dataset.rests
  for (const [c, id] of [['call', 'call'], ['reef', 'act'], ['both', 'which'], ['sheet', 'sheet']]) $(id).ariaDisabled = rests.includes(c) ? 'true' : null
}
let hand = 'main'   // which sail the rope moves
/* A look round the controls before the first sail: CONTROLS in lessons.js says what comes. One of them is lit, the crew has the rest and sails her. */
let touring = false, tourAt = -1, roams = null, back = false, sheetAt = 0, folded = null, knows = store.get('controls', false)
function tourOn() {
  if (tourAt === boat.stage || !course.steps[boat.stage]) return
  tourAt = boat.stage; stage.dataset.lit = course.steps[tourAt].lit; showControls()
  input.jib = shows('both') ? input.sheet : null; hold('main'); sheetAt = input.sheet; resetCall(); renderAct()
}
const handled = (what) => { if (course.tour && state === 'race' && course.steps[boat.stage]?.lit === what) boat.tried = what }
function tryControls() {
  calmCast(); for (const d of document.querySelectorAll('dialog[open]')) d.close()
  touring = knows = true; store.set('controls', true); sound.ready(); folded ??= !!options.gauges; options.gauges = false; cast()
}
/** Ashore again, or on to lesson 1, and the instruments are as you had them. */
function tourOver() { touring = false; tourAt = -1; if (folded !== null) { options.gauges = folded; folded = null } }
const options = { wheel: false, two: false, risk: true, daylight: false, gentle: calm, brack: true, far: 'medium', sound: true, silent: false, ...store.get('options', {}) }
for (const gone of ['spot', 'mini', 'boats']) delete options[gone]   // no switches: the green mark, the small map and other boats are always there
const sound = createSound({ on: options.sound, loud: options.silent, able: !asks })
let water = [72, 170], free = null   // the open water above and below, as the layout leaves it
let state = 'menu', boat, helm, input, trail, ghost, record, last = 0, clock = 100, pal, deck = null, deckLoading = false

const stage = $('stage'), chart = createChart($('chart')), dial = createDial($('round')), mini = createMini($('mini').querySelector('canvas'))
let glass   // the colors on the dark instruments
// After dusk the chart turns dark, whatever the phone's own theme is. Buttons and words keep the theme.
const dusky = () => (stageCourse?.sky?.height ?? 90) < -4, night = () => bled || dusky()
let pals   // the chart's own colors, and those of the blood: while the sea turns it shows some of both
const repaint = () => { stage.toggleAttribute('data-night', night()); { const h = stageCourse?.sky?.height ?? 90; stage.dataset.sky = h > 6 ? 'day' : h > -9 ? 'dusk' : 'night' } pals = [palette($('chart'), dusky()), { ...palette($('chart'), true), ...BLOOD }]; pal = pals[+bled]; glass = { ...palette($('open')), dark: true, hull: '#fffaf0', chartland: '#a89d7e', line: '#12303f', shoal: '#1a4760', deep: '#113248', flats: '#5d7467' }; if (bled) { Object.assign(glass, BLOOD, { water: '#0b0102' }) } }
/* While the sea is blood it's a night of its own (deck.js). The chart and the small map go as dark, on water that's nearly black. */
let red = false, bled = false, turn = 0   // what was asked for, which of the two shows, and how far the sea has turned, 0 to 1 (turning.js)
const BLOOD = { water: '#1c0406', shoal: '#3a0a0e', deep: '#0b0102', flats: '#3a2016', chartland: '#2b1712', line: '#7c3a2c', blood: 1 }
new MutationObserver(() => { repaint(); look() }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { repaint(); look() })
repaint()

/* The log. Each entry is its own document, so two devices never overwrite each other. */
const log = new Map(store.get('log', []))
let queue = new Map(store.get('queue', [])), db = null, canSave = 'waiting', flushing = false
const entries = () => [...log.values()]
const doneBy = (date, name) => entries().some((e) => e.date === date && !P.aside(e) && (e.who === name || e.who === 'both'))
// Whoever else sails here. Nobody, until someone joins.
const mates = () => who === 'me' ? [] : everyone(entries(), who).filter((n) => n !== who)

// Gives back how many points came with it. Something you did better a second time today only adds the difference.
function save(id, entry) {
  const before = who ? P.tally(entries(), who, today) : null
  if (entry) log.set(id, entry); else log.delete(id)
  queue.set(id, entry)
  keep()
  renderLog(); renderPicks()
  flush()
  if (!before) return 0
  const now = P.tally(entries(), who, today)
  if (now.reached && !before.reached) setTimeout(() => sound.play('goal'), entry?.kind === 'lap' || entry?.kind === 'real' || entry?.kind === 'lesson' ? 1100 : 300)
  return now.today - before.today
}
const inARow = () => P.streak(entries(), today)
// What was missed, for another day. knew says whether you had it right. Something you know is only noted when it was due.
const dueNow = () => who ? A.due(entries(), who, today) : [], dueLessons = () => dueNow().filter((id) => id.startsWith('lesson:') && lessonOf(id.slice(7))).map((id) => id.slice(7))
function noteAgain(id, knew) {
  if (!who || (knew && !dueNow().includes(id))) return
  const key = `${today}-again-${who}`, e = A.note(log.get(key), id, knew)
  if (e) save(key, { date: today, kind: 'again', who, ...e })
}

// What waits goes first, so it still fits if the phone's storage for the app runs full. A lap's track is only for racing
// it the same day, and it is by far the biggest part, so older ones stay in the shared log and not on the phone.
function keep() {
  // Without a crew nothing is waiting for anybody, and everything you ever sailed is in the queue too.
  const old = shift(today, -2), solo = !db && !app?.me
  for (const [id, e] of log) if (e.track && e.date < old && (solo || (db && !queue.has(id)))) { const { track, ...rest } = e; log.set(id, rest); if (solo && queue.has(id)) queue.set(id, rest) }
  store.set('queue', [...queue])
  store.set('log', [...log])
}
const declined = new Map()   // what the log won't take. It's tried again when the app opens, not every minute.
async function flush() {
  const waiting = [...queue].filter(([id, entry]) => !declined.has(id) || declined.get(id) !== entry)
  if (!db || flushing || !waiting.length) return
  flushing = true
  // All at once, and each by itself: one entry the log won't take never holds up the ones behind it.
  const codes = await Promise.all(waiting.map(async ([id, entry]) => {
    const ref = db.doc('log/' + id)
    try { await (entry ? ref.set(entry) : ref.delete()); if (queue.get(id) === entry) queue.delete(id); return 'yes' } catch (e) { if (e?.code === 'invalid_argument') declined.set(id, entry); return e?.code ?? 'later' }
  }))
  canSave = codes.includes('join') ? 'device' : codes.includes('full') ? 'full' : codes.some((c) => c !== 'yes' && c !== 'invalid_argument') ? 'later' : [...queue.keys()].some((id) => declined.has(id)) ? 'no' : 'yes'
  flushing = false
  if (canSave === 'yes' || canSave === 'no') flush()   // whatever came in meanwhile
  keep(); renderSaving()
}
async function connect() {
  let found = null
  try { found = await bridge?.use?.('db') } catch { /* stays on this device */ }
  if (!found) { canSave = 'device'; renderSaving(); return }
  db = found
  // Say so before the first lap if this account can only look.
  bridge.use('user').then((u) => u?.can?.('data.write')).then((ok) => { if (ok === false) { canSave = 'no'; renderSaving() } }).catch(() => {})
  db.collection('log').onSnapshot((snap) => {
    if (!snap.metadata.fromCache) log.clear()
    for (const d of snap.docs) { const e = d.data(); if (e && typeof e.date === 'string') log.set(d.id, e) }
    for (const [id, entry] of queue) if (entry && log.has(id)) { const e = best(entry, log.get(id)); queue.set(id, e); log.set(id, e) } else if (entry) log.set(id, entry); else log.delete(id)
    if (['waiting', 'later'].includes(canSave) && !snap.metadata.fromCache) { canSave = 'yes'; flush() }
    keep(); renderLog(); renderPicks()
    if (state === 'menu' && modeNow() === 'learn' && !picked && nextLesson() !== lessonKey) { lessonKey = null; setCourse(); demo() }
    renderMenu()
  }, (e) => { canSave = e?.code === 'join' ? 'device' : 'later'; renderSaving() })
  flush()
  // The forecast one phone fetched serves the other too.
  db.collection('conditions').onSnapshot((snap) => {
    for (const d of snap.docs) { const f = cleanForecast(d.data()); if (d.id === 'latest' && f && f.at > (forecast?.at ?? 0)) { forecast = f; store.set('forecast', f); if (state === 'menu' && modeNow() === 'real') { setCourse(); renderMenu() } } }
  }, () => {})
}
addEventListener('online', flush)
setInterval(flush, 45000)

function renderSaving() {
  $('saving').textContent = {
    waiting: 'Connecting to your shared log…',
    yes: queue.size ? 'Saving…' : 'Saved to your shared log.',
    later: 'No connection right now. New entries wait on this device and save when you’re back online.',
    full: 'Your crew’s log is full, so new entries stay on this phone.',
    no: 'You can sail here, but this phone can’t save to the shared log yet. The page’s owner can add you as an editor under Share. Until then, entries stay on this device.',
    device: 'Entries stay in this browser. Open the page from your Claude account to use the shared log.',
    ...app?.saving,
  }[canSave]
}

/* Points for the day. A small boat sails to the buoy, which is the goal you picked. */
const TINY = '<svg class="tiny" viewBox="0 0 26 26"><path class="s" d="M12 2v15H3Q9 11 12 2Z"/><path class="s j" d="M14 5v12h7Q19 9 14 5Z"/><path class="b" d="M2 19h22q-2 5-6 5H8q-4 0-6-5Z"/></svg>'
function fairway(box, t) {
  const at = Math.min(1, t.today / t.goal)
  if (!box.firstChild) box.innerHTML = '<svg class="sea" viewBox="0 0 120 8" preserveAspectRatio="none"><path d="M0 4q5-4 10 0t10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0 10 0"/></svg>' + TINY + '<svg class="buoy" viewBox="0 0 20 26"><path class="f" d="M10 1v11l9-5.5Z"/><path class="p" d="M10 1v14"/><path class="b" d="M4 24 7 13h6l3 11Z"/></svg>'
  box.style.setProperty('--at', at); box.classList.toggle('there', t.reached)
}
const days = (n) => n === 1 ? '1 day' : `${n} days`
function renderTally() {
  const t = P.tally(entries(), who, today), n = inARow()
  fairway($('tally').querySelector('.fairway'), t)
  $('tallyNow').textContent = t.reached ? `${t.today} points` : `${t.today} of ${t.goal}`
  $('tallyDays').textContent = days(n); $('tallyDays').hidden = !n
  $('tally').setAttribute('aria-label', `${t.today} of ${t.goal} points today${t.reached ? ', goal reached' : ''}. ${n ? `${days(n)} in a row. ` : ''}Points and your goal`)
}
const WHAT = (e) => e.kind === 'lap' ? 'Daily course' : e.kind === 'real' ? `Realistic${e.far === 'long' || e.far === 'medium' ? `, ${e.far}` : ''}${e.own ? ', your weather' : ''}` : e.kind === 'lesson' ? `Lesson: ${(LESSONS.find((l) => l.key === e.lesson)?.title ?? 'one').toLowerCase()}` : e.kind === 'game' ? e.game === 'again' ? 'One more time' : GAMES.find((g) => g.key === e.game)?.name ?? 'Small game' : IDEAS.find((i) => i.id === e.idea)?.name ?? 'Off the screen'
function renderPoints() {
  const list = entries(), t = P.tally(list, who, today), others = who === 'both' ? [] : mates(), row = (a, b) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))
  fairway($('pointsWay'), t)
  $('pointsNow').textContent = t.reached ? `${t.today} points today. That’s your goal.` : `${t.today} of ${t.goal} points today.`
  const mine = P.counted(list, who).filter((c) => c.e.date === today)
  $('pointsToday').replaceChildren(...mine.map(({ e, points }) => row(WHAT(e), `${points}`))); $('pointsToday').hidden = !mine.length
  $('goals').replaceChildren(el('legend', { textContent: 'Your goal for a day' }), ...P.GOALS.map((g) => {
    const input = el('input', { type: 'radio', name: 'goal', id: 'goal-' + g.key, checked: g.points === t.goal })
    input.onchange = () => { save(`${today}-goal-${who}`, { date: today, kind: 'goal', who, points: g.points }); renderPoints(); $('goal-' + g.key).focus({ preventScroll: true }) }
    return el('label', {}, input, el('span', {}, el('b', { textContent: g.name }), el('small', { textContent: `${g.points} points, about ${g.min} minutes` })))
  }))
  renderWeek(list); renderBadges(list)
  $('pointsAll').replaceChildren(row(others.length ? 'You, all together' : 'All together', `${t.all}`), ...others.map((m) => row(nameOf(m), `${P.tally(list, m, today).all}`)), row('Days in a row', `${inARow()}`))
}
// The week you share, or your own.
function renderWeek(list) {
  const names = who === 'both' ? mates() : [who, ...mates()], w = Rk.week(list, names.length ? names : [who], today), two = names.length > 1
  $('weekTitle').textContent = two ? 'This week, together' : 'This week'
  $('weekWay').max = w.target; $('weekWay').value = Math.min(w.sum, w.target); $('weekWay').setAttribute('aria-label', `${w.sum} of ${w.target} points`)
  $('weekNow').textContent = w.reached ? `${w.sum} points, and ${w.target} was the goal. Well sailed${names.length === 2 ? ', both' : two ? ', everyone' : ''}.` : `${w.sum} of ${w.target} points by Sunday. ${two ? 'It counts whoever sails them.' : 'That’s five days at your goal.'}`
}
function renderBadges(list) {
  const has = Rk.badges(list, who)
  $('badgeCount').textContent = has.size ? `Badges, ${has.size} of ${Rk.BADGES.length}` : 'Badges'
  $('badges').replaceChildren(...[...Rk.BADGES].sort((a, b) => has.has(b.key) - has.has(a.key)).map((b) => {
    const li = el('li', { className: has.has(b.key) ? 'on' : '' }); li.innerHTML = flag(b.flag)
    li.append(el('span', {}, el('b', { textContent: b.name }), el('small', { textContent: has.has(b.key) ? b.said : b.how }))); return li
  }))
}
/** The badges that are new since then. */
function wonSince(had) { const now = Rk.badges(entries(), who); return Rk.BADGES.filter((b) => now.has(b.key) && !had.has(b.key)) }
let hadThen = new Map()
/* The pelican. It speaks once after a sail, and once more if you tap it. */
let sailed = null
let pokes = 0, turning = 0, omenOver = 0
/* The sea turns, or turns back, while you sail on (turning.js). For people who ask for less motion the water just fades to dark, behind
   the controls, and the other night or day is there when it clears. */
function turnSea() {
  red = !red; look(); if (!red) omen()
  if (calm) {
    clearTimeout(turning); stage.dataset.turn = ''
    turning = setTimeout(() => { turn = +red; bleed(); omen(red); turning = setTimeout(() => { delete stage.dataset.turn }, 160) }, 300)
  }
  if (red && !found()) { store.set('found', true); delete $('facts').dataset.drip; if (store.get('warned', 0)) return Pel.TOLD }
  return red ? Pel.RED : Pel.BLUE
}
// Whether the sea has ever turned on this phone. The pelican's own list of what it has said knows too.
const found = () => store.get('found', false) || store.get('heard', []).includes('red')
/** What the warning and the red drop go by (pelican.js). */
const tempt = () => ({ sails: store.get('finished', 0), warned: store.get('warned', 0), found: found(), lesson: !!(course.lesson || course.steps), port: !!course.port, against: !!live || !!dared() })
/** A little further, by the clock on the wall. In the dark halfway the one night or day takes over from the other. */
function turnOn(dt) {
  if (calm || turn === +red) return
  const was = turn; turn = S.clamp(turn + (red ? dt / TAKES.there : -dt / TAKES.back), 0, 1); look(); deck?.settle()
  if ((turn >= DARK) !== bled) bleed(!bled)
  if (red && was < TITLE && turn >= TITLE) omen(true)
}
const TITLE = 0.6   // the words come up with the moon
function bleed(to = red) { bled = to; stage.toggleAttribute('data-blood', bled); repaint(); look() }
/** The big glowing words on the water: the title when it turns, and your time at the end of a sail while it's blood. */
function omen(title = false) {
  clearTimeout(omenOver); const box = $('omen'), time = state === 'done' && red && !course.lesson
  if (title) omenOver = setTimeout(omen, 2700)
  if (title || time) {
    const [small, big] = title ? ['The sea turns', 'Blood tide'] : ['Your time', clockText(boat.t)], sheet = state === 'done' ? $('done') : null, beside = !!sheet && sheet.offsetWidth < stage.clientWidth * 0.8
    $('omenWhat').textContent = small; $('omenIs').textContent = $('omenIs').dataset.again = big
    box.style.inset = `${sheet ? 0 : water[0]}px 0 ${sheet ? beside ? 0 : Math.max(0, stage.clientHeight - sheet.offsetTop) : water[1]}px ${beside ? sheet.offsetLeft + sheet.offsetWidth : 0}px`
  }
  box.toggleAttribute('data-on', title || time)
}
function brack(facts, line = Pel.speak(facts, store.get('heard', []))) {
  sailed = facts; $('brack').hidden = options.brack === false; if ($('brack').hidden) return
  if (!walks) store.set('heard', [...store.get('heard', []).filter((id) => id !== line.id), line.id].slice(-Pel.KEEP))
  $('brackIs').innerHTML = Pel.pelican(line.mood); $('brackIs').setAttribute('aria-label', `${Pel.NAME} the pelican. Say something else`); $('brackSays').textContent = line.text
}
$('brackIs').onclick = () => {
  const line = ++pokes % Pel.PATIENCE === 0 ? turnSea() : undefined
  if (sailed) brack(sailed, line); $('brackIs').firstChild.classList.add('ruffled')
}
// Once, on the first way back to the dock, it asks for your first name, on a screen of its own. The answer stays on the phone until you're in a crew.
const calledMe = () => app?.me ? app.names?.[app.me] : store.get('name', '')
function askName() {
  $('nameSay').textContent = ''; $('nameIs').value = calledMe() || ''
  $('nameWhy').textContent = `${Pel.NAME}, the pelican with an opinion about every sail, uses it when talking to you. It stays on this phone, and others only see it if you join a crew.`
  $('nameBox').showModal(); if (matchMedia('(pointer: fine)').matches) $('nameIs').focus()
}
$('named').onsubmit = (e) => { e.preventDefault(); const n = aName($('nameIs').value); if (!n) { $('nameSay').textContent = NOT_A_NAME; return } store.set('name', n); $('nameBox').close() }
$('nameSkip').onclick = $('nameClose').onclick = () => $('nameBox').close()
$('nameBox').addEventListener('close', () => { if (store.get('name', null) === null) store.set('name', ''); renderCalls() })   // it never asks twice
$('callsNew').onclick = askName
function renderCalls() {
  $('calls').hidden = !app || !!app.me; const n = calledMe()
  $('callsYou').textContent = n ? `${Pel.NAME} calls you ${n}.` : `${Pel.NAME} doesn’t know your name.`; $('callsNew').textContent = n ? 'Change it' : 'Tell it'
}
$('brackName').textContent = Pel.NAME; $('brackWho').textContent = Pel.NAME
function showWon(won = wonSince(hadThen)) {
  $('won').hidden = !won.length
  $('won').replaceChildren(...won.map((b) => { const p = el('button', { type: 'button', onclick: () => openPoints('badgeBox') }); p.innerHTML = flag(b.flag); p.append(el('span', {}, el('b', { textContent: `New badge: ${b.name}.` }), ` ${b.said} `, el('u', { textContent: 'See them all' }))); return p }))
}
function openPoints(at) { renderPoints(); renderCalls(); $('points').showModal(); if (at) $(at).scrollIntoView({ block: 'start', behavior: 'instant' }) }
$('tally').onclick = () => openPoints(); $('badgesGo').onclick = () => openPoints(); $('lockerAll').onclick = () => openPoints('badgeBox')
/* Under your log: a flag for every badge, in its colors once you have it, and one to aim for. A press on a flag says what it takes. Only your own. */
let flagged = ''
function renderLocker() {
  const list = entries(), has = Rk.badges(list, who), next = Rk.aim(list, who), pick = Rk.BADGES.find((b) => b.key === flagged)
  $('lockerTitle').replaceChildren('Badges', ...(has.size ? [' ', el('small', { textContent: `${has.size} of ${Rk.BADGES.length}` })] : []))
  const row = $('lockerFlags'); if (!row.firstChild) row.append(...Rk.BADGES.map((b) => { const f = el('button', { type: 'button', id: 'flag-' + b.key, onclick: () => { flagged = flagged === b.key ? '' : b.key; renderLocker() } }); f.innerHTML = flag(b.flag); return f }))
  for (const b of Rk.BADGES) { const f = $('flag-' + b.key), on = has.has(b.key); f.classList.toggle('on', on); f.setAttribute('aria-pressed', String(b === pick)); f.setAttribute('aria-label', `${b.name}, ${on ? 'yours' : 'not yet'}`) }
  const b = pick ?? next?.badge, tell = (first, ...rest) => $('lockerSay').replaceChildren(el('b', { textContent: first }), ...rest)
  if (!b) tell('All of them are yours.', ' The flag locker is full.')
  else if (pick) tell(`${b.name}.`, ` ${has.has(b.key) ? b.said : b.how}${b === next?.badge && next.say ? ` ${next.say}` : ''}`)
  else if (next.say) tell(`Nearly yours: ${b.name}.`, ` ${b.how} ${next.say}`)
  else tell(`${has.size ? 'None is close yet. Try' : 'One to aim for:'} ${b.name}.`, ` ${b.how}`)
}
$('pointsClose').onclick = () => $('points').close()
// The end of a sail: the points count up, and the little boat sails on.
let counting = 0
function earn(got) {
  showWon()
  const t = P.tally(entries(), who, today), n = inARow(), box = $('earnedWay'); clearInterval(counting)
  $('earned').hidden = false
  fairway(box, { ...t, today: t.today - got, reached: t.today - got >= t.goal })
  const said = got ? t.reached && t.today - got < t.goal ? `That’s your goal for today. ${n > 1 ? `${days(n)} in a row.` : 'See you tomorrow.'}` : t.reached ? `${t.today} today, past your goal.` : `${t.today} of ${t.goal} today.` : 'You had the points for this one already. A better result adds more.'
  $('earnedWord').textContent = said
  const show = (v) => { $('earnedNow').textContent = got ? `+${v} points` : `${t.today} points today` }, end = () => { clearInterval(counting); show(got); fairway(box, t) }
  if (calm || walks || !got) return end()
  let v = 0; show(0); setTimeout(() => fairway(box, t), 350)
  counting = setInterval(() => { v++; show(v); if (v % 5 === 0) sound.play('count'); if (v >= got) end() }, Math.max(18, 800 / got))
}
function renderLog() {
  const n = inARow(), ids = who === 'me' ? ['me'] : everyone(entries(), who), alone = who !== 'both' && ids.length < 2, first = who === 'both' ? ids[0] : who, rest = ids.filter((i) => i !== first), on = (date, list) => list.some((i) => doneBy(date, i))
  $('streak').textContent = n === 0 ? 'Day one is waiting' : n === 1 ? 'One day on the log' : `${n} days on the log`
  $('streakNote').textContent = todayLine(ids, who, ids.filter((i) => doneBy(today, i)))
  // One dot for you, and one for whoever else sails with you. Alone there's only yours.
  const box = $('days'), said = []
  box.replaceChildren(...Array.from({ length: 14 }, (_, i) => {
    const date = shift(today, i - 13), a = on(date, [first]), b = !alone && on(date, rest)
    if (a || b) said.push(alone ? date : `${date}: ${ids.filter((x) => doneBy(date, x)).map((x) => x === who ? 'you' : nameOf(x)).join(' and ')}`)
    return el('div', { className: date === today ? 'now' : '' }, 'SMTWTFS'[S.weekday(date)], el('i', { className: 'k' + (a ? ' on' : '') }), ...(alone ? [] : [el('i', { className: 'o' + (b ? ' on' : '') })]), String(+date.slice(8)))
  }))
  box.setAttribute('aria-label', 'Last 14 days. ' + (said.join(', ') || 'Nothing logged yet.'))
  $('whose').hidden = $('who').hidden = alone
  if (!alone) {
    $('whose').replaceChildren(el('i', { className: 'k' }), first === who ? 'You' : nameOf(first), ' ', el('i', { className: 'o' }), rest.length === 1 ? nameOf(rest[0]) : 'Your crew')
    // A phone that's signed in is one person's, or everyone's around one screen. Without a sign-in you say who you are.
    $('who').replaceChildren(el('legend', { textContent: 'This phone sails as' }), ...[...(app?.me ? [app.me] : ids), 'both'].map((p) => {
      const input = el('input', { type: 'radio', name: 'who', id: 'who-' + p, value: p, checked: p === who }); input.onchange = () => sailAs(p)
      return el('label', {}, input, el('span', { textContent: nameOf(p) }))
    }))
  }
  renderSaving(); renderGames(); renderTally(); renderLocker()
}

/* One thing off the screen, picked by the date. The kind changes from day to day. */
const onRoad = () => place === 'road'
let skipped = 0
const solo = () => who !== 'both' && !mates().length
function pick() {
  const all = ideasFor(solo(), onRoad()), kinds = Object.keys(KINDS).filter((k) => all.some((i) => i.kind === k)), day = Math.round(Date.parse(today + 'T00:00Z') / 864e5) + skipped
  const list = all.filter((i) => i.kind === kinds[day % kinds.length])
  return list[Math.floor(day / kinds.length) % list.length]
}
function renderPicks() {
  $('road').checked = onRoad()
  $('placeNote').textContent = onRoad()
    ? `Pack 6 feet of cord${solo() ? '' : ' each'}, about 2 meters. ` + (app ? 'The app works without a signal once you’ve opened it on wifi.' : 'Open the game once on wifi and leave the tab open. The chart keeps working if the signal goes.')
    : `Keep 6 feet of cord${solo() ? '' : ' each'} by the sofa, about 2 meters.`
  const held = document.activeElement?.id, idea = pick(), ticks = el('div', { className: 'ticks' })
  const alone = who !== 'both'
  for (const name of alone ? [who] : mates()) {
    const id = `${today}-${idea.id}-${name}`, on = log.has(id)
    const b = el('button', { type: 'button', id: 'tick-' + name, textContent: alone ? (on ? 'Done' : 'I did it') : on ? `${nameOf(name)} did it` : nameOf(name) })
    b.setAttribute('aria-pressed', String(on))
    b.setAttribute('aria-label', `${name === who ? 'I' : nameOf(name)} did ${idea.name}`)
    if (on && alone) b.textContent = 'Done, 10 points'
    b.onclick = () => save(id, on ? null : { date: today, kind: idea.kind, who: name, idea: idea.id })
    ticks.append(b)
  }
  if (alone) for (const m of mates()) if (log.has(`${today}-${idea.id}-${m}`)) ticks.append(el('span', { textContent: `${nameOf(m)} did it` }))
  const swap = el('button', { type: 'button', className: 'link', id: 'swap', textContent: 'Another one' })
  swap.onclick = () => { skipped++; renderPicks() }
  ticks.append(swap)
  $('pick').replaceChildren(el('span', { className: 'kind', textContent: `${KINDS[idea.kind]}, ${idea.min} min` }), el('h3', { textContent: idea.name }), el('p', { textContent: idea.how }), ticks)
  if (held) $(held)?.focus({ preventScroll: true })
}
function renderIdeas() {
  const all = ideasFor(solo(), onRoad())
  const group = (title, list) => el('div', {}, el('h3', { textContent: title }), ...list.map((i) => el('details', {}, el('summary', {}, i.name, ...(i.min ? [el('small', { textContent: `${i.min} min` })] : [])), el('p', { textContent: i.how }))))
  $('groups').replaceChildren(...Object.entries(KINDS).filter(([kind]) => all.some((i) => i.kind === kind)).map(([kind, title]) => group(title, all.filter((i) => i.kind === kind))), group('For a free afternoon', LONGER))
}
$('road').onchange = () => { place = $('road').checked ? 'road' : 'home'; store.set('place', place); skipped = 0; renderPicks(); renderIdeas() }

/* Small games. The best round of the day is logged for each of you. */
const gameLog = (key, name) => log.get(`${today}-game-${key}-${name}`)
const games = createGames({
  today: () => today, who: () => who, seeded: S.seeded, load: (k, or) => store.get(`${k}-${who}`, or), store: (k, v) => store.set(`${k}-${who}`, v),
  played: (key) => !!gameLog(key, who),
  rival(key) {
    const best = (who === 'both' ? [] : mates()).map((m) => ({ name: nameOf(m), e: gameLog(key, m) })).filter((x) => x.e).sort((a, b) => b.e.score / b.e.of - a.e.score / a.e.of)[0]
    return best ? { name: best.name, score: best.e.score, of: best.e.of } : null
  },
  save(key, score, of, ms) {
    hadThen = Rk.badges(entries(), who)
    const before = gameLog(key, who)
    return who && (!before || score / of > before.score / before.of) ? save(`${today}-game-${key}-${who}`, { date: today, kind: 'game', who, game: key, score, of, ms }) : 0
  },
  won: () => wonSince(hadThen).map((b) => `New badge: ${b.name}. ${b.said}`),
  note: (id, ok) => { if (id.startsWith('quiz:') && !walks) store.set('asked', (ok ? Ask.seen : (s, q) => Ask.missed(Ask.seen(s, q), q))(askedYet(), id.slice(5))); noteAgain(id, ok) }, left: () => dueNow().filter((id) => question(id)),
  began: (key) => tally('start', 'game-' + key), ended: (key) => tally('finish', 'game-' + key),
  closed: () => { renderGames(); renderMenu() }, hear: (name) => sound.play(name), air: sound.air,
})
function renderGames() {
  const g = gameOfDay(today), said = (key) => [...people()].reverse().filter((n) => gameLog(key, n)).map((n) => key === 'tie' ? `${nameOf(n)} tied one` : `${nameOf(n)} ${gameLog(key, n).score} of ${gameLog(key, n).of}`).join(', ')
  const back = dueNow().filter((id) => question(id)).length
  $('backBox').hidden = !back
  $('backWord').textContent = back === 1 ? 'One question you missed is ready for another try.' : `${back} questions you missed are ready for another try.`
  // Today's comes first and has the main button. The others stand beside it, in the open.
  $('gameList').replaceChildren(...[g, ...GAMES.filter((q) => q !== g)].map((q) => {
    const now = q === g, name = now && q.key === 'tie' ? `Tie a ${KNOTS[knotOfDay(today)].name.toLowerCase()}` : q.name
    const b = el('button', { type: 'button', className: now && !back ? 'main' : '', textContent: gameLog(q.key, who) ? 'Play again' : 'Play', onclick: () => games.open(q.key) })
    b.setAttribute('aria-label', `${b.textContent}: ${name}`)
    return el('li', {}, el('div', {}, ...(now ? [el('span', { className: 'kind', textContent: 'Today’s game' })] : []), el('h3', { textContent: name }), el('p', { textContent: said(q.key) ? `Today: ${said(q.key)}.` : q.line })), b)
  }))
}

/* The small map, north up */
function drawMap() {
  if (course.spot.world) return   // Realistic has a picture of its own
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg')
  const add = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; svg.append(n); return n }
  const path = (points, close) => 'M' + points.map(([e, n]) => `${e.toFixed(0)} ${(-n).toFixed(0)}`).join('L') + (close ? 'Z' : '')
  svg.setAttribute('viewBox', '-2700 -1900 6100 4300'); svg.setAttribute('role', 'img')
  svg.setAttribute('aria-label', `Map of the water off Richmond. Today’s course is ${course.spot.name}. Wind from the ${compassWord(course.from)}.`)
  add('rect', { x: -2700, y: -1900, width: 6100, height: 4300, style: 'fill:var(--shoal)' })
  add('path', { d: path(CHANNEL), style: 'fill:none;stroke:var(--deep);stroke-width:190;stroke-linejoin:round' })
  add('path', { d: path(FLATS, true), style: 'fill:var(--flats)' })
  for (const p of [MAINLAND, BROOKS]) add('path', { d: path(p, true), style: 'fill:var(--chartland);stroke:var(--line);stroke-width:14' })
  add('path', { d: path(WALL), style: 'fill:none;stroke:var(--soft);stroke-width:34;stroke-dasharray:90 60' })
  add('path', { d: path(PIER), style: 'fill:none;stroke:var(--soft);stroke-width:34' })
  for (const [name, dx, dy] of [['Point Richmond', 480, 0], ['Marina Bay', 10, 20], ['Brooks Island', 60, 420], ['Potrero Reach', 100, 760], ['Long Wharf', 300, 480]]) {
    const [e, n] = PLACES.find((q) => q.name === name).at
    add('text', { x: e + dx, y: -n + dy, 'text-anchor': 'middle', style: 'font:600 235px Barlow,sans-serif;fill:var(--ink)' }, name)
  }
  const [e, n] = course.spot.at, a = (course.from * Math.PI) / 180
  const tip = [e + 330 * Math.sin(a), -n - 330 * Math.cos(a)], tail = [e + 1050 * Math.sin(a), -n - 1050 * Math.cos(a)], side = [Math.cos(a) * 120, Math.sin(a) * 120], neck = [e + 560 * Math.sin(a), -n - 560 * Math.cos(a)]
  add('path', { d: `M${tail}L${neck}`, style: 'stroke:var(--wind);stroke-width:75;fill:none' })
  add('path', { d: `M${tip}L${neck[0] + side[0]} ${neck[1] + side[1]}L${neck[0] - side[0]} ${neck[1] - side[1]}Z`, style: 'fill:var(--wind)' })
  add('circle', { cx: e, cy: -n, r: 190, style: 'fill:var(--mark);stroke:var(--panel);stroke-width:50' })
  $('map').replaceChildren(svg)
}

/* Realistic: the day's wind, tide and current */
const bayTime = (t, more = {}) => new Date(t).toLocaleTimeString('en-US', { timeZone: there?.zone ?? HOME.zone, hour: 'numeric', minute: '2-digit', ...more })
// Away from home the phone's clock and the water's clock differ, so the screen says whose time it is.
const abroad = () => { const now = Date.now(); return bayTime(now) !== new Date(now).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }
const feet = (v) => (Math.round(v * 10) / 10 || 0).toFixed(1)
const COMPASS = Array.from({ length: 16 }, (_, i) => i * 22.5)
function cleanForecast(f, most = 14) {
  const n = (v) => typeof v === 'number' && Number.isFinite(v)
  if (!f || !n(f.at) || !['AccuWeather', 'NWS', 'Yr', 'Open-Meteo'].includes(f.source) || !Array.isArray(f.hours)) return null
  const list = f.hours.filter((h) => h && n(h.t) && n(h.kn) && n(h.from)).slice(0, most).map((h) => ({ t: h.t, kn: S.clamp(h.kn, 0, 99), gust: n(h.gust) ? S.clamp(h.gust, h.kn, 150) : h.kn, from: ((h.from % 360) + 360) % 360, miles: n(h.miles) ? h.miles : null, rain: n(h.rain) ? h.rain : null, words: String(h.words ?? '').slice(0, 40), dark: h.dark === true }))
  // null when nobody could look for warnings, which isn't the same as none. Yr and Open-Meteo give us none.
  const alerts = !Array.isArray(f.alerts) || f.source === 'Open-Meteo' || f.source === 'Yr' ? null : f.alerts.filter((a) => a && n(a.start) && n(a.end)).slice(0, 8).map((a) => ({ name: String(a.name).slice(0, 60), start: a.start, end: a.end }))
  return list.length ? { source: f.source, at: f.at, hours: list, alerts } : null
}
// A newer forecast that arrives by itself leaves the hour you picked and your answer alone.
function useForecast(f, quiet = false) {
  const t = quiet && hourAt ? hours()[hourAt]?.t : null
  // An answer without water leaves the water that was there.
  if (there) { const o = there.f ?? {}, tide = f.level ? f : o, flow = f.current ? f : o; there.f = { ...f, level: tide.level ?? null, tideAt: tide.tideAt, turns: tide.turns, current: flow.current ?? null, currentAt: flow.currentAt, waves: f.waves ?? o.waves ?? null }; keepThere() } else forecast = f
  hourAt = 0
  if (t) hourAt = Math.max(0, hours().findIndex((h) => h.t === t))
  if (!quiet && !yours) call = null
  if (!there) { store.set('forecast', f); db?.doc('conditions/latest').set(f).catch(() => { /* the other phone can fetch its own */ }) }
  if (state === 'menu') { setCourse(); demo(); renderMenu() }
}
const WHY = {
  needs_reauth: 'AccuWeather needs you to sign in again in Claude’s settings.', server_not_connected: 'This account has no AccuWeather connector.',
  approval_required: 'AccuWeather wasn’t allowed for this page.', consent_required: 'AccuWeather wasn’t allowed for this page.', not_in_manifest: 'AccuWeather wasn’t allowed for this page.',
  blocked_by_policy: 'AccuWeather isn’t available to this page.', selection_required: 'Pick which AccuWeather connector to use in Claude, then try again.', rate_limited: 'Too many requests just now. Try again in a minute.',
}
const canAsk = () => !!(mcp || app?.wind)
// A forecast that's more than an hour old isn't "right now", and the page says how old it is.
const isOld = (f = wind0()) => !past && !yours && f.source !== 'usual' && Date.now() - f.at > 36e5
const ago = (t) => { const h = Math.round((Date.now() - t) / 36e5); return h < 2 ? 'an hour ago' : `${h} hours ago` }
async function getWind(quiet = false) {
  if (getting || past || !canAsk()) return
  getting = true; windNote = ''; if (!quiet || isOld()) renderReal()
  const asked = there
  try {
    const f = there ? cleanAway(await app.place(roughly(there.world.here.lat), roughly(there.world.here.lon))) : app ? cleanForecast(await app.wind())
      : C.readForecast((await mcp.callTool('AccuWeather®', 'widgets-hourly-claude', { queryParams: { locationKey: C.RICHMOND, unit: 'imperial' } })).payload, Date.now())
    if (!f) throw { code: 'empty' }
    getting = false
    if (past) return   // you've picked another day meanwhile, and right now gets its wind when you come back
    if (asked !== there) { renderReal(); return void windNow() }   // you've moved on meanwhile
    if (there && f.zone) there.zone = f.zone
    useForecast(f, quiet)
  } catch (e) { console.warn(e); if (!quiet || isOld()) windNote = (app ? e?.code === 'offline' || navigator.onLine === false ? 'No signal right now, so the wind couldn’t load.' : e?.code === 'busy' || e?.code === 'slow_down' ? 'Too many places at once just now. Try again in a while, or set the weather yourself.' : 'The weather service didn’t answer.' : WHY[e?.code] ?? 'AccuWeather didn’t answer.') }
  getting = false; renderReal()
}
/* How long a Realistic sail is. */
const havenLink = () => el('button', { type: 'button', id: 'havenGo', className: 'link', textContent: haven.name, onclick: openHavens })
function renderFar() {
  $('toHarbor').hidden = !app?.harbors
  for (const r of $('lengths').querySelectorAll('input')) r.checked = r.value === (haven ? 'harbor' : lengthOf(options.far).key)
  if (course.port) { $('farSay').replaceChildren('Into ', havenLink(), `, ${Math.max(1, Math.round(par / 60))} min.`); return }
  if (haven) { $('farSay').replaceChildren('No berth in ', havenLink(), ' works in this wind, so you sail outside.'); return }
  const miles = milesOf(course), least = Math.max(1, Math.round(par / 60))
  $('farSay').textContent = `${course.marks.length} marks, ${miles.toFixed(1)} nautical ${miles.toFixed(1) === '1.0' ? 'mile' : 'miles'}${par ? `, ${least} min` : ''}.${course.short ? ' There’s no room for a longer one here in this wind.' : ''}`
}
for (const r of $('lengths').querySelectorAll('input')) r.onchange = () => {
  if (r.value === 'harbor') { openHavens(); return }   // it's yours once you've picked one
  haven = null; options.far = r.value; store.set('options', options); setCourse(); demo(); renderMenu()   // a longer way round is a new route, so the sail you had doesn't come along
}
function renderReal() {
  if (modeNow() !== 'real' || !course.real) return
  const f = wind0(), list = hours(), h = course.hour, w = course.water, known = f.source !== 'usual', old = isOld(f), when = (hourAt || past) && list[hourAt] ? bayTime(h.t) : 'right now'
  $('title').textContent = `${there?.name ?? 'Richmond'}${past ? `, ${`${Past.dateWord(past.day)}, ${when.replace(':00', '')}`.replace(/\s/g, '\u00a0')}` : yours ? ', your weather' : hourAt ? ' at ' + when.replace(':00', '') : old ? '' : ' right now'}`
  // Three numbers to look at. The sentences are under “More about this water”.
  const high = heightOf(course.sea), ft = high / 0.3048, rough = course.sea.swell?.H > course.sea.H ? 'long swell' : SEA[course.sea.rough].toLowerCase(), tile = (name, value, unit, line, words) => el('div', {}, el('dt', { textContent: name }), el('dd', { title: words }, el('b', { textContent: value }), ' ' + unit, el('small', { textContent: line })))
  $('tiles').replaceChildren(
    tile('Wind', h.kn, h.kn === 1 ? 'knot' : 'knots', `from ${letters(h.from)}`, C.windWord(h)),
    tile('Gusts', h.gust, h.gust === 1 ? 'knot' : 'knots', h.gust > h.kn + 1 ? `${h.gust - h.kn} more` : 'steady', ''),
    metric() ? high < 0.95 ? tile('Waves', Math.max(5, Math.round(high * 20) * 5), 'cm', rough, '') : tile('Waves', high.toFixed(1), 'meters', rough, '')
      : ft < 0.95 ? tile('Waves', Math.max(1, Math.round(ft * 12)), Math.round(ft * 12) > 1 ? 'inches' : 'inch', rough, '') : tile('Waves', ft < 3 ? ft.toFixed(1) : Math.round(ft), 'feet', rough, ''))
  $('tiles').classList.toggle('guess', !known); renderFar()
  renderTide(list); $('tideWord').firstChild.textContent = `${there && w.height === null ? 'Wind by the hour' : past ? 'Tide that day' : 'Tide today'}${abroad() ? `, ${there?.name ?? 'Richmond'} time` : ''} `
  const row = (name, text) => el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: text }))
  const knots = Math.abs(w.v).toFixed(1), next = w.peak
  $('water').replaceChildren(
    row('Wind', `${known ? '' : 'A guess: '}${C.windWord(h)}${h.gust > h.kn + 1 ? `, gusts to ${h.gust}` : ''}`),
    row('Tide', there ? tideThere(w) : `${feet(w.height)} feet and ${w.tide?.kind === 'high' ? 'rising' : 'falling'}. ${w.tide?.kind === 'high' ? 'High' : 'Low'} water ${bayTime(w.tide.t)}, ${feet(w.tide.v)} feet.`),
    row('Current', there ? currentThere(w) : (w.slack ? 'Slack, hardly moving.' : `${knots} knots, ${C.wayWord(w)} to the ${w.way === 'flood' ? 'north-northwest' : 'southeast'}.`) + (next ? ` Strongest ${bayTime(next.t)}, ${Math.abs(next.v).toFixed(1)} knots.` : '') + (w.slackAt && !w.slack ? ` Slack ${bayTime(w.slackAt.t)}.` : '')),
    row('Waves', C.seaWord(course.sea, metric())),
    row('Sun', sunWord(h.sun ?? h.t)),
    ...(course.port ? [row('Harbor', harborWord())] : []), row('Boats', boatWord()),
    ...(h.words ? [row('Sky', `${h.words}${h.miles != null ? `, you can see ${h.miles < 1 ? 'less than a mile' : C.count(h.miles, 'mile')}` : ''}.`)] : []),
  )
  $('whenNow').hidden = !past; $('whenGo').hidden = !!haven && !past; $('ownGo').hidden = !!past; $('ownGo').textContent = yours ? 'Change the weather' : 'Set the weather yourself'; $('ownNo').hidden = !yours || !!past
  $('source').textContent = past ? pastWord(f) : yours ? `You set this weather yourself.${there?.note ? ' ' + there.note : ''} Not for navigation.` : (old ? `${getting ? 'Getting newer wind…' : windNote} This forecast is from ${ago(f.at)}.`.trim() : getting ? 'Getting today’s wind…' : windNote ? `${windNote} These numbers are ${known ? `from ${bayTime(f.at)}` : 'a guess'}.` : { AccuWeather: `AccuWeather, ${bayTime(f.at)}.`, NWS: `National Weather Service, ${bayTime(f.at)}.`, Yr: `Yr, from MET Norway, ${bayTime(f.at)}.`, 'Open-Meteo': `Open-Meteo, ${bayTime(f.at)}.`, usual: 'No forecast yet, so the wind is a guess.' }[f.source]) + (there?.note ? ' ' + there.note : '') + unwarned(f) + ' Not for navigation.'
  $('windRow').hidden = !canAsk() || !!past || !!yours; $('getWind').disabled = getting
  $('getWind').textContent = ['AccuWeather', 'NWS', 'Yr', 'Open-Meteo'].includes(f.source) && !(old && windNote) ? 'Refresh the wind' : windNote ? 'Try again' : 'Get today’s wind'
  // Buttons for the wind stand in the way only while the wind is a guess, or old with no newer one.
  const home = known && !(old && windNote) ? $('moreWind') : $('askWind'); if ($('windRow').parentNode !== home) home.append($('windRow'))
  // They make the call first, then hear what a careful skipper would say.
  const j = C.judge(h, w, f.alerts, course.sea, there && { ...there.world.here, metric: metric() })
  $('wouldYou').hidden = !known || call !== null
  $('verdict').textContent = call === null || !known ? '' : `${call === j.go ? (j.go ? 'Agreed, go.' : 'Good call, stay in.') : j.go ? 'You could go.' : 'Better to stay in.'} ${j.why}${j.go ? '' : ' Sail it here instead.'}${j.go && !f.alerts && !past && !yours ? ' Look for weather warnings first, since they aren’t included here.' : ''}${course.capped ? ` The game stops at ${C.TOP} knots.` : ''}`
}
// A day that has been: where its wind comes from, and what the water rests on.
const pastWord = (f) => `${past.sail ? `Your own sail, in ${past.sail.hour.own ? 'the weather you set for it' : 'the same wind and water'}${past.sail.track && course.far === past.sail.far ? '. The way you went then sails beside you' : ''}.` : 'Open-Meteo’s wind for that day, hour by hour.'} ${Past.waterWord(past.day, there, f)}${there?.note ? ' ' + there.note : ''} Not for navigation.`
// Warnings we couldn't look for are said, or the page would sound as if there were none.
const unwarned = (f) => f.source === 'usual' || f.alerts ? '' : f.source === 'NWS' || f.source === 'Open-Meteo' && inUs() ? ' Weather warnings couldn’t be loaded.' : f.source === 'Open-Meteo' || f.source === 'Yr' ? ' Weather warnings aren’t included, because we only have them for the US.' : ' Weather warnings aren’t included.'
// When it gets dark, or light again, at the place you sail.
function sunWord(t) {
  const next = crossing(t, herePlace().lat, herePlace().lon)
  return !next ? 'It doesn’t cross the horizon today.' : next.up ? `Down, so boats show their lights. Up again ${bayTime(next.t)}.` : `Up until ${bayTime(next.t)}. After that, boats show their lights.`
}
/* The tide through the day, with the hour you're looking at. Drag along it, or use the arrow keys. */
let nearest = null
function renderTide(list = hours()) {
  const width = $('tide').clientWidth; if (!width) return
  const at = Math.min(hourAt, list.length - 1), art = $('tide').firstElementChild, h = list[at]
  const f = wind0(), level = heard()?.level, per = metric() ? 1 : 1 / 0.3048
  // Somewhere else the curve comes from the sea model, and where that has nothing it shows the wind.
  const other = !there ? {} : level ? { level: (t) => C.levelAt(level, t) * per, next: (t) => { const n = C.turnAfter(heard(), t); return n && { ...n, v: n.v * per } }, unit: metric() ? 'm' : 'ft' } : { level: (t) => windAt(f.hours, t), next: () => null }
  const day = tideDay({ now: past ? list[0].t : Date.now(), whole: !!past, hours: list, at, width, time: (t) => bayTime(t).replace(':00', ''), ...other })
  art.setAttribute('viewBox', `0 0 ${width} ${day.tall}`); art.replaceChildren(...day.kids); nearest = day.nearest
  const w = course.water
  $('hour').max = list.length - 1; $('hour').value = at; $('hour').disabled = list.length < 2
  $('tide').classList.toggle('one', list.length < 2)
  $('hour').setAttribute('aria-valuetext', `${at || past ? bayTime(h.t) : 'Now'}${h.dark ? ', dark' : ''}. Wind ${C.count(h.kn, 'knot')}, gusts ${h.gust}. ${there ? tideThere(w) : `Tide ${feet(w.height)} feet, ${w.tide?.kind === 'high' ? 'rising' : 'falling'}.`}`)
}
// While a finger moves only the pictures and numbers follow. The rest waits until it lets go.
function pickHour(i, done) {
  if (i !== hourAt) { hourAt = i; call = null; course = realCourse(i); renderReal(); renderScene() }
  if (done) { setCourse(); demo(); renderMenu() }
}
$('hour').oninput = () => pickHour(+$('hour').value, true)
{
  const box = $('tide'), at = (e) => nearest?.(e.clientX - box.getBoundingClientRect().left) ?? 0; let on = false
  box.addEventListener('pointerdown', (e) => { if ($('hour').disabled || !e.isPrimary) return; on = true; box.setPointerCapture(e.pointerId); pickHour(at(e)) })
  box.addEventListener('pointermove', (e) => { if (on) pickHour(at(e)) })
  for (const type of ['pointerup', 'pointercancel']) box.addEventListener(type, () => { if (on) { on = false; pickHour(hourAt, true) } })
}
/* The map behind the Realistic start screen. */
function renderScene() {
  const on = state === 'menu' && !!who && modeNow() === 'real' && !!course.real
  $('bay').hidden = !on; if (!on) return
  const w = course.water, box = $('scene').getBoundingClientRect(); if (!box.width) return   // folded away
  $('flowWord').textContent = w.known === false ? 'Current unknown' : w.slack ? 'Current slack' : `Current ${Math.abs(w.v).toFixed(1)} knots`
  // The two words stand where the wind arrow isn't.
  $('legend').dataset.at = Math.cos(course.from * Math.PI / 180) < 0.1 ? 'top' : 'foot'
  const key = $('legend').getBoundingClientRect()
  drawWater($('scene'), { width: box.width, height: box.height, course, keep: [[key.left - box.left - 4, key.top - box.top - 4, key.right - box.left + 4, key.bottom - box.top + 4]], room: { left: 0, right: box.width, top: 0, bottom: box.height } })
}
$('getWind').onclick = () => getWind()
/* Your own weather: the sky, the wind, the waves and the light in one place, and a way back to the forecast. */
$('ownKinds').append(...Own.KINDS.map((k) => el('label', {}, el('input', { type: 'radio', name: 'own', value: k.key }), el('span', { textContent: k.name }))))
$('ownFrom').replaceChildren(...COMPASS.map((d) => el('option', { value: d, textContent: compassWord(d) })))
$('ownLight').replaceChildren(...Own.LIGHTS.map(([key, name]) => el('option', { value: key, textContent: name })))
// What you changed yourself stays when you pick another sky.
let ownBase = 0, ownKept = new Set()
const ownSky = () => $('ownKinds').querySelector('input:checked')?.value ?? 'clear'
function suggestOwn() { const s = Own.suggest(ownSky(), ownBase); if (!ownKept.has('ownKn')) $('ownKn').value = s.kn; if (!ownKept.has('ownWave')) $('ownWave').value = s.wave ?? '' }
function openOwn() {
  const h = told().hours.length > 1 ? C.ahead(told(), Date.now())[0] ?? told().hours.at(-1) : told().hours[0], o = yours, from = o?.from ?? h.from, s = o && Own.suggest(o.sky, h.kn)
  ownBase = h.kn; ownKept = new Set(o ? [...o.kn === s.kn ? [] : ['ownKn'], ...o.wave === s.wave ? [] : ['ownWave']] : [])
  $('ownWave').replaceChildren(el('option', { value: '', textContent: 'Made by the wind' }), ...Own.WAVES.map((m) => el('option', { value: m, textContent: `${SEA[seaOf(m, 12).rough]}, ${heightWord(m, metric())}` })))
  const sky = o?.sky ?? Own.kindFor(weatherOf(h)); for (const r of $('ownKinds').querySelectorAll('input')) r.checked = r.value === sky
  $('ownFrom').value = COMPASS[Math.round(from / 22.5) % 16]; $('ownLight').value = o?.light ?? 'now'; $('ownKn').value = o?.kn ?? h.kn; $('ownWave').value = o?.wave ?? ''
  if (!o) suggestOwn(); $('ownBack').hidden = !yours; $('ownSky').showModal()
}
const ownDone = (o) => { setYours(o); hourAt = 0; call = null; windNote = ''; if ($('ownSky').open) $('ownSky').close(); show('real'); toSheet(); windNow(); $('start').focus({ preventScroll: true }) }
$('ownGo').onclick = openOwn; $('ownClose').onclick = () => $('ownSky').close()
$('ownKinds').onchange = suggestOwn
for (const id of ['ownKn', 'ownWave']) $(id).oninput = () => ownKept.add(id)
$('ownForm').onsubmit = (e) => {
  e.preventDefault(); const kn = Math.round(+$('ownKn').value); if (!(kn >= 0 && kn <= 60)) return
  ownDone({ at: Date.now(), sky: ownSky(), kn, from: +$('ownFrom').value, wave: $('ownWave').value === '' ? null : +$('ownWave').value, light: $('ownLight').value })
}
$('ownNo').onclick = $('ownBack').onclick = () => ownDone(null)
for (const [id, go] of [['wouldGo', true], ['wouldStay', false]]) $(id).onclick = () => { call = go; renderReal(); $('start').focus({ preventScroll: true }) }

/* The menu */
/* A dare: somebody's lap came with the link that opened the page. It stays until you sail something else. */
const homeNow = () => window.dailySail?.home ?? location.origin   // at the app's second address, friends still get the first
let dare = null, dareNote = '', dareSide = 1, dareLink = '', dareTime = '', lapPic = null
const dared = () => dare && !live && !touring && (who ? modeNow() : 'daily') === 'daily' ? dare : null
const dayWord = (date) => new Date(date + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
function takeDare() {
  const text = /^#dare=([\w-]+)$/.exec(location.hash)?.[1]; if (!text) return false
  history.replaceState(null, '', location.pathname.replace(/^\/race$/, '/') + location.search)
  dare = Dare.unpack(text, today); mode = 'daily'
  dareNote = dare ? '' : 'That dare couldn’t be read. Part of the link may be missing, so ask for it again.'
  return true
}
$('dareNot').onclick = () => { dare = null; setCourse(); demo(); renderMenu(); $('start').focus({ preventScroll: true }) }
addEventListener('hashchange', () => { if (state === 'menu' && takeDare()) { setCourse(); demo(); renderMenu(); toSheet() } })
const lapId = (name) => `${today}-lap-${name}`
const lap = (name) => log.get(lapId(name))
// Nobody has sailed here yet: a line says what this is and where to start. Nothing is kept from you.
let newHere = !walks
const isNew = () => newHere === 'test' || newHere && who === 'me' && !entries().length
/* What's new waits to be opened: one line on the page ashore, never on the opening, on the sheet or on the water. It comes a few times and goes by itself. */
const news = due(today)
let caught = catchUp(store.get('news', null), isNew(), news); store.set('news', caught.keep)
// The newest day stands open. On a phone the days before it are one line each, until you press one.
$('newsList').replaceChildren(...byDay(news).map(({ on, list }, i) => {
  const all = list.map((n) => el('p', {}, el('b', { textContent: n.what }), el('span', { textContent: n.say }))); if (!i) return el('section', {}, el('h3', { textContent: dayWord(on) }), ...all)
  return el('details', { open: innerWidth >= 900 }, el('summary', {}, el('h3', { textContent: dayWord(on) }), el('small', { textContent: list.length === 1 ? '1 thing' : `${list.length} things` })), el('div', {}, ...all))
}))
function openNews() { caught = catchUp(null, true, news); store.set('news', caught.keep); $('news').showModal(); $('fresh').hidden = true }
$('freshGo').onclick = openNews; $('newsClose').onclick = () => $('news').close(); $('builtClose').onclick = () => $('built').close()
// Both have an address of their own, to send to somebody. Pressed here, they open in place.
$('newsGo').onclick = (e) => { e.preventDefault(); openNews() }; $('builtGo').onclick = (e) => { e.preventDefault(); $('built').showModal() }
function openRead() { const page = /^#(new|built|water)$/.exec(location.hash)?.[1]; if (!page) return; history.replaceState(null, '', location.pathname + location.search); if (page === 'new') return openNews(); $('built').showModal(); if (page === 'water') $('waterReal').scrollIntoView({ block: 'start', behavior: 'instant' }) }
addEventListener('hashchange', () => { if (state === 'menu') openRead() })
$('more').addEventListener('toggle', () => { if ($('more').open && modeNow() === 'real') { renderReal(); renderScene() } })   // the curve and the map need their width
/* The opening for somebody who comes back: their name, their days in a row and today's course, with one button that casts off.
   Once today's course is sailed, for somebody new, and with a dare in the link, it's the opening everybody gets. */
const comesBack = () => !!who && !dare && !live && entries().some((e) => e.who === who && ['lap', 'real'].includes(e.kind) && e.date < today) && !lap(who)
function renderHail() {
  const on = comesBack(), n = on ? inARow() : 0, name = on ? calledMe() || (who !== 'me' && who !== 'both' ? nameOf(who) : '') : ''
  $('hailSays').toggleAttribute('data-back', on); $('castOff').hidden = $('hailDay').hidden = !on
  $('hailSay').textContent = !on ? 'Learn to sail, a little every day.' : `Welcome back${name ? `, ${name}` : ''}.${n > 1 ? ` ${days(n)} in a row.` : ''}`
  $('hailDay').textContent = on ? `Today’s course: ${S.makeCourse(today).title}` : ''
  { const says = on ? 'Other ways to sail' : 'Start sailing'; if ($('begin').dataset.word) $('begin').dataset.word = says; else $('begin').textContent = says }
}
$('castOff').onclick = () => { sound.ready(); show('daily'); cast() }
function renderMenu() {
  if (state !== 'menu') return
  renderHail()
  $('fresh').hidden = isNew() || !caught.list.length; if (caught.list.length) $('freshSay').textContent = headline(caught.list)
  const fresh = isNew(), calm0 = fresh && modeNow() === 'learn'; if (fresh) document.body.dataset.new = calm0 ? 'learn' : ''; else delete document.body.dataset.new
  $('ways').open = !calm0 || $('ways').open && !!$('ways').dataset.asked   // somebody new meets one lesson first, and the other ways on one line
  $('ready').hidden = false
  const what = modeNow(), done = doneLessons()
  $('toRace').hidden = !canRace(); $('mode-' + what).checked = true; if (!casting) $('start').disabled = false
  $('kicker').textContent = course.lesson ? `Lesson ${course.lesson} of ${LESSONS.length}${dueLessons().includes(course.key) ? ', worth sailing again' : ''}` : what === 'real' ? '' : what === 'race' ? 'Today’s course, at the same moment' : dared() ? dare.date === today ? 'A dare, on today’s course' : `A dare, on the course of ${dayWord(dare.date)}` : course.twist ? `Today’s course. ${S.airWord(course.wind.speed)}, ${C.count(course.wind.speed, 'knot')}` : 'Today’s course'
  if (what !== 'real') $('title').textContent = course.title
  $('idea').textContent = course.lesson ? `${course.idea} ${course.how}` : what === 'real' ? '' : course.goal
  $('water').hidden = $('moreWind').hidden = $('when').hidden = what !== 'real'
  $('map').hidden = $('target').hidden = what === 'real'
  $('moreWord').textContent = what === 'real' ? 'Map, tide and another hour' : 'Where you’re sailing'
  // Out in real wind before you can turn round? Nobody stops you, but it says what helps.
  const missing = (course.needs ?? (course.lesson || entries().some((e) => e.who === who && ['lap', 'real'].includes(e.kind)) ? [] : ['trim', 'tack'])).filter((k) => !done.has(k))
  $('whereGo').hidden = what !== 'real' || !app?.place
  $('needs').hidden = !missing.length
  $('needs').replaceChildren('Easier after ', ...missing.flatMap((k, i) => [i ? ' and ' : '', el('button', { type: 'button', className: 'link', textContent: `“${lessonOf(k).title}”`, onclick: () => pickLesson(k) })]), '.')
  const race = what === 'daily' && !dared() ? rival() : null, broken = what === 'daily' && dareNote
  $('rival').hidden = !race && !dared() && !broken; $('dareNot').hidden = !dared()
  $('rival').textContent = dared() ? `${dare.name || 'A friend'} sailed it in ${clockText(dare.ms / 1000)} and dares you to beat that. The blue boat sails that lap beside you.` : broken ? dareNote : race ? `${race.name} sailed it in ${clockText(race.ms / 1000)}. Race that lap.` : ''
  $('real').hidden = what !== 'real'
  if (what === 'real') renderReal()
  const go = course.lesson ? (done.has(course.key) ? 'Sail it again' : 'Start this lesson') : dared() ? 'Take the dare' : 'Cast off'
  if (casting) $('start').dataset.word = go; else $('start').textContent = go
  $('openBook').hidden = !course.lesson
  $('openBook').textContent = `All ${LESSONS.length} lessons`
  const best = people().filter((n) => lap(n)?.ms).map((n) => `${nameOf(n)} ${clockText(lap(n).ms / 1000)}${lap(n).two ? ' with both sails' : ''}`)
  $('target').textContent = `You sail ${course.spot.name}. Wind ${C.count(course.wind.speed, 'knot')} from the ${compassWord(course.from)}${course.shifty ? ', shifty' : ''}. ${C.seaWord(course.sea)}`
    + (par ? ` Beat ${clockText(par)}.` : '') + (who === 'both' ? ' One of you steers, the other trims.' : '') + (what === 'daily' && best.length && !dared() ? ` Today: ${best.join(', ')}.` : '')
  drawMap(); renderScene(); renderStart()
}
function show(what) { calmCast(); tourOver(); mode = what; store.set('mode', what); call = null; setCourse(); demo(); tend(); renderMenu() }
// Realistic gets its own wind when it opens, and a newer one by itself once it is half an hour old, which is as often as our server asks. In Claude each look is a question to your connector, so there the button does it.
const windNow = () => {
  lookAround()
  if (past || !who || modeNow() !== 'real' || state !== 'menu' || !canAsk()) return
  const known = C.fresh(heard(), Date.now())
  if (!known || (app && Date.now() - heard().at > 30 * 6e4)) getWind(known)
}
for (const m of ['learn', 'daily', 'real', 'race']) $('mode-' + m).onchange = () => { show(m); windNow() }
addEventListener('online', windNow); addEventListener('ashore', windNow); addEventListener('offline', () => { if (state === 'menu') renderReal() })

/* Other boats in Realistic. Made-up ones always, and real ones for right now where some send a signal. */
let around = null
const CREDIT = {
  aishub: ['Data: AISHub contributors', 'https://www.aishub.net'], volunteers: ['Open Waters AIS volunteer database, ODbL', 'https://openwaters.io/ais/faq/license/'],
  kystverket: ['Norwegian Coastal Administration, NLOD 2.0', 'https://data.norge.no/nlod/en/2.0'], barentswatch: ['BarentsWatch', 'https://www.barentswatch.no/en/articles/api-terms-and-conditions/'], digitraffic: ['Fintraffic / digitraffic.fi, CC BY 4.0', 'https://www.digitraffic.fi/en/terms-of-service/'],
}
// Asked for by the water you sail on, rounded to about 10 km like the weather.
const waterAt = () => { const [e, n] = course.spot.at, o = there ? there.world : ORIGIN; return { o, lat: roughly(o.lat + n / 111195), lon: roughly(o.lon + e / 111195 / Math.cos(o.lat * Math.PI / 180)) } }
async function lookAround() {
  if (haven || !app?.boats || !who || modeNow() !== 'real' || state !== 'menu' || hourAt || past || navigator.onLine === false) return
  const { o, lat, lon } = waterAt(), key = `${lat},${lon}`
  if (around?.key === key && Date.now() - around.at < (around.failed ? 6e4 : 2.5 * 6e4)) return
  const mine = around = { key, at: Date.now(), boats: around?.key === key ? around.boats : [], from: around?.key === key ? around.from : [], waiting: true }
  try { Object.assign(mine, await app.boats(lat, lon), { failed: false }) } catch { mine.failed = true; mine.boats = []; mine.from = [] }
  mine.waiting = false; mine.origin = [(lon - o.lon) * 111195 * Math.cos(o.lat * Math.PI / 180), (lat - o.lat) * 111195]
  if (mine === around && state === 'menu') renderReal()
}
const realBoats = () => {
  if (!course.real || course.port || hourAt || past || !around || around.waiting || !around.origin || Date.now() - around.at > 10 * 6e4) return []
  const w = waterAt(); if (around.key !== `${w.lat},${w.lon}`) return []
  const gone = (Date.now() - around.at) / 1000 * 0.514444
  return T.layIn(around.boats.map((b) => ({ ...b, e: b.e + Math.sin(b.h * Math.PI / 180) * b.v * gone, n: b.n + Math.cos(b.h * Math.PI / 180) * b.v * gone })), course, around.origin)
}
function boatWord() {
  if (course.port) return 'None in the harbor. You have it to yourself, and so do the docks.'
  const n = realBoats().length, w = waterAt(), looked = around?.key === `${w.lat},${w.lon}` && Date.now() - around.at < 10 * 6e4, made = 'made-up ones that keep the rules, to practice with'
  return n ? `Real ones near you right now: ${T.kindsOf(realBoats())}. And a few ${made}. Many small boats send no signal, so not every boat is shown.`
    : `A few ${made}. ${hourAt || past ? 'Real ones show only for right now.' : looked && around.waiting ? 'Looking for real ones…' : app?.boats && navigator.onLine === false ? 'Your phone needs a signal to look for real ones.' : !looked || around.failed ? 'Real ones can’t be reached right now.' : 'No signals from real boats reach us here right now. For that, somebody nearby has to listen and share them.'}`
}
function putBoats() {
  const on = course.real && !course.port, real = on ? realBoats() : []
  boat.others = boat.others.filter((o) => o === S.swimmer(boat)); boat.traffic = null
  if (on) { boat.traffic = T.makeTraffic(course, course.real ? seed() : today, real); boat.others.push(...boat.traffic.others) }
  const meet = on && boatToMeet(), one = meet && T.crossing(meet, boat, course); if (one) { boat.traffic.others.push(one); boat.others.push(one) }
  const from = real.length ? around.from.filter((k) => CREDIT[k]) : []
  $('boatFrom').hidden = !real.length
  $('boatFrom').replaceChildren(...(real.length ? [`${real.length} real ${real.length === 1 ? 'boat' : 'boats'}, from `, link('Open Waters AIS', 'https://openwaters.io/ais/'), ...from.flatMap((k) => ['. ', link(...CREDIT[k])]), '. Changed: rounded, and the names tidied up. Not for navigation.'] : []))
  if (real.length) note(`For real out here: ${T.kindsOf(real, 3)}. ${from.map((k) => CREDIT[k][0]).join('. ')}`, 9)
  listBoats()
}
/** Under Pause: what the real ones around you are, how fast, how far and which way. */
function listBoats() {
  const list = boat.others.filter((o) => o.real).map((o) => ({ o, d: Math.hypot(o.x - boat.x, o.z - boat.z) })).sort((a, b) => a.d - b.d), most = list.length > 4 ? 3 : 4
  const far = (d) => d < 926 ? metric() ? `${Math.round(d / 50) * 50} meters` : `${Math.round(d * 3.281 / 100) * 100} feet` : `${(d / 1852).toFixed(1)} nautical ${(d / 1852).toFixed(1) === '1.0' ? 'mile' : 'miles'}`
  $('boatList').hidden = !list.length
  $('boatList').replaceChildren(...list.slice(0, most).map(({ o, d }) => { return el('li', {}, el('b', { textContent: o.name ?? T.wordOf(o) }), `, ${o.name ? T.wordOf(o).toLowerCase() + ', ' : ''}${T.fastOf(o)}, ${far(d)} to the ${compassWord(Math.round((course.from + Math.atan2(o.x - boat.x, o.z - boat.z) * 180 / Math.PI) / 45) * 45)}`) }), ...(list.length > most ? [el('li', { textContent: `And ${T.kindsOf(list.slice(most).map(({ o }) => o), 3)}` })] : []))
}
/* In the 3D view a tag stands over each boat you can see: the nearest first, and none on top of another or of the controls. */
const tags = Array.from({ length: 4 }, () => { const t = el('span', { hidden: true }, el('b', {}), el('small', {})); $('tags').append(t); return t })
function tagBoats(top, bottom, spot = deck && ((...at) => deck.spot(...at))) {
  const used = [], hits = (a, b) => a[0] < b[0] + b[2] + 6 && b[0] < a[0] + a[2] + 6 && a[1] < b[1] + b[3] + 6 && b[1] < a[1] + a[3] + 6, w = stage.clientWidth, h = stage.clientHeight, list = !spot || state !== 'race' ? [] : boat.others.filter(T.tagged).map((o) => ({ o, d: Math.hypot(o.x - boat.x, o.z - boat.z) })).sort((a, b) => a.d - b.d)
  for (const { o } of list) {
    if (used.length === tags.length) break
    const is = FLEET[o.kind], top = is.mast ? is.mast.at(-1)[1] : 10.5, at = spot(o.x, o.z, top); if (!at || at.metre * is.long < 7) continue   // too far off to see
    if (course.spot && !(performance.now() < o.lookedAt + 2000)) { o.lookedAt = performance.now(); o.shows = showing(course.spot, boat, o, top) }
    if (o.shows < top * 0.3) continue   // behind the land
    const t = tags[used.length], [what, fast] = T.tagOf(o); if (t.firstChild.textContent !== what) t.firstChild.textContent = what; if (t.lastChild.textContent !== fast) t.lastChild.textContent = fast
    t.hidden = false; const tw = t.offsetWidth, th = t.offsetHeight, x = at.x - tw / 2, y = at.y - th - 12
    if (x < 6 || x + tw > w - 6 || y < top + 4 || y + th > h - bottom || [...used, ...busy].some((u) => hits([x, y, tw, th], u))) { t.hidden = true; continue }
    t.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; used.push([x, y, tw, th])
  }
  for (const t of tags.slice(used.length)) t.hidden = true
}
const link = (textContent, href) => el('a', { textContent, href, target: '_blank', rel: 'noopener' })
// The sun moves on while you're ashore, too.
setInterval(() => { if (document.hidden) return; windNow(); if (state === 'menu' && stageCourse?.sky && !hourAt && !past && !yours) { stageCourse.sky = skyOf(stageCourse); repaint() } }, 5 * 6e4)
function sailAs(n) { who = n; store.set('who', n); lessonKey = null; setCourse(); demo(); renderMenu(); renderPicks(); renderLog(); $('who-' + n)?.focus({ preventScroll: true }) }
// Someone joined, left or changed their name.
addEventListener('crew', () => { setNames(app?.names); renderPicks(); renderIdeas(); renderLog(); renderCalls(); tend(); if (state === 'menu') renderStart() })
addEventListener('waiting', () => { if (state === 'menu') renderMenu() })

/* Somewhere else. The phone works out the shore and the water itself, and asks the server only for the weather. */
/** The US and its islands, as far as its Weather Service goes. */
const inUs = () => ['US', 'PR', 'VI', 'GU', 'MP', 'AS'].includes(there?.country) || there?.f?.source === 'NWS'
const metric = () => !!there && !inUs()
const windAt = (list, t) => { const later = list.findIndex((h) => h.t > t), i = later < 0 ? list.length : Math.max(1, later), a = list[Math.min(i, list.length) - 1], b = list[Math.min(i, list.length - 1)]; return a.kn + (b.kn - a.kn) * S.clamp((t - a.t) / (b.t - a.t || 1), 0, 1) }
const tall = (m) => metric() ? `${Math.abs(m).toFixed(1)} meters` : `${Math.abs(m / 0.3048).toFixed(1)} feet`
/** Which of NOAA's stations it's worked out for, and how far that is from where you sail. */
const gauge = (g) => { const away = Math.hypot((g.lon - there.world.here.lon) * Math.cos(g.lat * Math.PI / 180), g.lat - there.world.here.lat) * (metric() ? 111.2 : 69.1); return `NOAA’s, for ${g.name}, ${away < 1 ? `less than a ${metric() ? 'kilometer' : 'mile'}` : C.count(Math.round(away), metric() ? 'kilometer' : 'mile')} away.` }
const size = (m) => metric() ? `${m.toFixed(1)} meters` : `${(m / 0.3048).toFixed(1)} feet`
const tideThere = (w, f = heard()) => w.height === null ? 'Not known here.' : f?.tideAt ? `${size(w.height)}${w.tide ? ` and ${w.tide.kind === 'high' ? 'rising' : 'falling'}. ${w.tide.kind === 'high' ? 'High' : 'Low'} water ${bayTime(w.tide.t)}, ${size(w.tide.v)}` : ''}. ${gauge(f.tideAt)}` : `${tall(w.height)} ${w.height < 0 ? 'below' : 'above'} the middle of the sea level${w.tide ? `, ${w.tide.kind === 'high' ? 'rising' : 'falling'}. ${w.tide.kind === 'high' ? 'High' : 'Low'} water about ${bayTime(w.tide.t)}` : ''}. From a model, not a tide table.`
const currentThere = (w, f = heard()) => !w.known ? 'Not known here, so it’s left out.' : (w.slack ? 'Hardly any.' : `${w.v.toFixed(1)} knots to the ${compassWord(w.to)}.`) + (f?.currentAt ? ` ${gauge(f.currentAt)}` : ' A rough estimate: the model’s points are 5 miles apart.')
const num = (v) => typeof v === 'number' && Number.isFinite(v)
function cleanAway(f, most) {
  const own = cleanForecast(f, most); if (!own) return null
  const list = (v, keys) => Array.isArray(v) && v.length > 12 && v.length < 60 && v.every((p) => p && keys.every((k) => num(p[k]))) ? v.map((p) => Object.fromEntries(keys.map((k) => [k, p[k]]))) : null
  let zone = f.zone; try { new Intl.DateTimeFormat('en-US', { timeZone: zone }) } catch { zone = 'UTC' }
  const level = list(f.level, ['t', 'm']), current = list(f.current, ['t', 'kn', 'to']), waves = list(f.waves, Past.WAVE)
  return { ...own, zone, level, current, waves, ...Past.stationsOf(f, level, current) }
}
// Kept on this phone only: the place, rounded where it came from the phone itself, and its last forecast.
const keepThere = () => store.set('there', there && { name: there.name, lat: there.lat, lon: there.lon, country: there.country, zone: there.zone, f: there.f })
async function goThere(p) {
  let bytes = null, note = ''
  try { const r = await fetch(`./shore/${pieceOf(p.lat, p.lon)}.bin`); if (r.ok) bytes = new Uint8Array(await r.arrayBuffer()); else if (r.status !== 404) throw Error() } catch { note = 'The shore couldn’t load, so this is open water for now.' }
  const world = worldAt(p, bytes)
  if (!world) return `There’s no sea with room to sail near ${p.name === 'Near you' ? 'you' : p.name}. Try a town by the coast.`
  haven = null
  there = { name: p.name, lat: p.lat, lon: p.lon, country: p.country ?? '', zone: p.zone ?? HOME.zone, world, f: p.f ?? null }
  past = null; hourAt = 0; call = null; windNote = ''; there.note = note; keepThere()
  return ''
}
function goHome() { there = haven = past = null; hourAt = 0; call = null; windNote = ''; keepThere() }
const settle = () => { $('where').close(); show('real'); windNow(); toSheet(); $('start').focus({ preventScroll: true }) }
let seeking = 0
async function pickPlace(p) {
  const mine = ++seeking; $('whereSay').textContent = 'Looking for water…'
  await new Promise((r) => setTimeout(r, 30))
  const no = await goThere(p); if (mine !== seeking) return
  $('whereSay').textContent = no; if (no) return
  const been = [{ name: p.name, where: p.where ?? '', country: p.country ?? '', lat: p.lat, lon: p.lon }, ...store.get('been', []).filter((q) => q.name !== p.name)].slice(0, 4)
  if (p.name !== 'Near you') store.set('been', been)
  settle()
}
let been4 = null   // the walk's own, so nothing of yours is touched
const placeRow = (p) => { const b = el('button', { type: 'button' }, el('strong', { textContent: p.name }), el('small', { textContent: p.where || '' })); b.onclick = () => pickPlace(p); return b }
function openWhere() {
  $('whereSay').textContent = ''; $('whereName').value = ''; $('whereNear').hidden = !navigator.geolocation
  // Where you've been comes first, and is only on this phone. Then the water the lessons are on, and good places elsewhere.
  const been = been4 ?? store.get('been', []), more = GOOD.filter((p) => !been.some((q) => q.name === p.name)), home = el('button', { type: 'button', id: 'whereHome' }, el('strong', { textContent: 'Richmond' }), el('small', { textContent: 'California, USA, where the lessons are' }))
  home.onclick = () => { goHome(); settle() }
  $('whereList').replaceChildren(...(been.length ? [el('h3', { textContent: 'Where you’ve sailed' }), ...been.map(placeRow)] : []), el('h3', { textContent: 'Good places to sail' }), home, ...more.map(placeRow), el('h3', { textContent: 'Out at sea, where the swell runs' }), ...OUT.filter((p) => !been.some((q) => q.name === p.name)).map(placeRow))
  $('where').showModal()
}
$('whereGo').onclick = openWhere
$('whereClose').onclick = () => $('where').close()
for (const id of ['where', 'havens', 'otherDay']) $(id).addEventListener('close', () => { if (!$(id).open) seeking++ })   // a search you left doesn't come back
$('whereForm').onsubmit = async (e) => {
  e.preventDefault(); const name = $('whereName').value.trim(), mine = ++seeking; if (name.length < 2) return
  $('whereSay').textContent = 'Searching…'
  try {
    const list = await app.find(name); if (mine !== seeking) return
    $('whereSay').textContent = list.length ? '' : `Nothing found for “${name}”. Check the spelling, or try a bigger town nearby.`
    if (list.length) { $('whereList').replaceChildren(...list.map(placeRow)); $('whereName').blur() }
  } catch (e) { if (mine === seeking) $('whereSay').textContent = navigator.onLine === false || e?.code === 'offline' ? 'You need a signal to search. The places below work without one, once you’ve been there.' : e?.code === 'slow_down' ? 'That was a lot of searches. Try again in a few minutes.' : 'The search didn’t answer. Try again in a moment.' }
}
// Asked only here, on a tap, and rounded before anything else happens with it.
$('whereNear').onclick = () => {
  const mine = ++seeking; $('whereSay').textContent = 'Asking your phone where it is…'
  navigator.geolocation.getCurrentPosition(({ coords }) => { if (mine === seeking) pickPlace({ name: 'Near you', lat: roughly(coords.latitude), lon: roughly(coords.longitude), country: /^en-US/.test(navigator.language) ? 'US' : '' }) },
    (no) => { if (mine === seeking) $('whereSay').textContent = no.code === 1 ? 'Your phone didn’t allow it. You can search for a town instead.' : 'Your phone couldn’t find out where it is. You can search for a town instead.' }, { enableHighAccuracy: false, maximumAge: 6e5, timeout: 15000 })
}

/* Another day: any date back to 1940, and the Realistic sails you've finished, each in its own wind and water. */
const sails = () => sails4 ?? Past.cleanSails(store.get('sails', []))
let sails4 = null   // the walk's own, so nothing of yours is touched
/** The sail you're sailing again, as long as the way round is still the same. */
const again = () => course.real && !course.port && past?.sail?.track && (course.far ?? 'short') === past.sail.far ? past.sail : null
function keepSail(ms) {
  // AccuWeather's terms don't let anyone keep its numbers, and a harbor is a picture of its own.
  if ((walks && !sails4) || course.port || wind0().source === 'AccuWeather') return
  let list = Past.withSail(sails(), Past.sailOf({ course, f: wind0(), there, track: record, ms, two: allTwo }), again()?.id ?? null)
  if (sails4) return void (sails4 = list)
  // A full phone keeps fewer of them.
  for (; list.length; list = list.slice(0, -1)) try { localStorage.setItem('daily-sail-sails', JSON.stringify(list)); return } catch { /* one less, then */ }
}
function sailDay(day, f, sail = null) {
  past = { day, f, sail }; if (yours) setYours(null); haven = null; call = null; windNote = ''; hourAt = sail ? 0 : Past.afternoon(f.hours, there?.zone ?? HOME.zone)
  $('otherDay').close(); show('real'); toSheet(); $('start').focus({ preventScroll: true })
}
async function pickSail(s) {
  const mine = ++seeking; $('daySay').textContent = 'Getting it ready…'; await new Promise((r) => setTimeout(r, 30))
  if (s.place) { if (there?.lat !== s.place.lat || there.lon !== s.place.lon) { const no = await goThere(s.place); if (mine !== seeking) return; if (no) return void ($('daySay').textContent = no) } } else goHome()
  options.far = s.far
  sailDay(new Date(s.hour.t).toLocaleDateString('en-CA', { timeZone: s.place?.zone ?? HOME.zone }), Past.windOf(s), s)
}
function openDays() {
  const list = sails(), row = (s) => { const w = Past.sailWord(s, HOME.zone), b = el('button', { type: 'button' }, el('strong', { textContent: w.name }), el('small', { textContent: w.more })); b.onclick = () => pickSail(s); return b }
  $('daySay').textContent = ''; $('dayForm').hidden = !app?.day; $('dayIs').max = dayNow(); if (!$('dayIs').value) $('dayIs').value = past && !past.sail ? past.day : shift(today, -365)
  $('sailList').replaceChildren(...list.map(row)); $('sailsNone').hidden = !!list.length; $('sailsGone').hidden = !list.length
  $('otherDay').showModal()
}
$('whenGo').onclick = openDays
$('whenNow').onclick = () => { past = null; hourAt = 0; call = null; show('real'); windNow() }
$('otherClose').onclick = () => $('otherDay').close()
$('sailsGone').onclick = () => { if (!sails4) store.set('sails', []); else sails4 = []; $('otherDay').close(); openDays() }
$('dayForm').onsubmit = async (e) => {
  e.preventDefault(); const day = $('dayIs').value, mine = ++seeking, asked = there, at = there?.world.here ?? HOME
  if (!/^\d{4}-/.test(day) || day < Past.FIRST_DAY || day > dayNow()) return void ($('daySay').textContent = 'Pick a day from January 2, 1940 up to today.')
  $('daySay').textContent = 'Getting that day’s wind…'
  try {
    const f = cleanAway(await app.day(roughly(at.lat), roughly(at.lon), day), 25); if (mine !== seeking || asked !== there) return
    if (!f) throw { code: 'empty' }
    if (there) there.zone = f.zone
    sailDay(day, f)
  } catch (e) { if (mine === seeking) $('daySay').textContent = navigator.onLine === false || e?.code === 'offline' ? 'You need a signal for another day. Your own sails below work without one.' : e?.code === 'busy' || e?.code === 'slow_down' ? 'Too many days at once just now. Try again in a while.' : 'The weather archive didn’t answer. Try again in a minute.' }
}

/* Harbors, from OpenStreetMap. The phone keeps the last few, so they work without a signal, and works out the way in by itself. */
const havenKey = (h) => `${h.lat},${h.lon}`, havens = () => { const l = store.get('havens', []); return Array.isArray(l) ? l.filter((h) => h && num(h.lat) && num(h.lon) && typeof h.name === 'string' && cleanHarbor(h.data)) : [] }
const farOf = (h) => { const o = there ?? HOME; return Math.hypot((h.lat - o.lat) * 111195, (h.lon - o.lon) * 111195 * Math.cos(o.lat * Math.PI / 180)) }, farTo = (h) => { const m = farOf(h); return metric() ? (m < 950 ? `${Math.max(1, Math.round(m / 100))}00 meters away` : `${(m / 1000).toFixed(m < 9500 ? 1 : 0)} km away`) : m < 400 ? 'Right here' : `${(m / 1609).toFixed(m < 15000 ? 1 : 0)} miles away` }
const havenRow = (h) => { const b = el('button', { type: 'button' }, el('strong', { textContent: h.name }), el('small', { textContent: farTo(h) })); b.onclick = () => pickHaven(h); return b }
let havenList = { key: '', list: [] }
async function openHavens() {
  const mine = ++seeking, at = there?.world.here ?? HOME, lat = roughly(at.lat), lon = roughly(at.lon), key = `${lat},${lon}`, close = (h) => Math.hypot(h.lat - at.lat, (h.lon - at.lon) * Math.cos(at.lat * Math.PI / 180)) < 0.25
  const show = (list) => $('havenList').replaceChildren(...list.map(havenRow)), kept = havens().filter(close)
  $('havenSay').textContent = ''; $('havens').showModal()
  if (havenList.key === key) return show(havenList.list)
  show(kept); $('havenSay').textContent = 'Looking for harbors…'
  try {
    const list = (await app.harbors(lat, lon)).filter((h) => num(h?.lat) && num(h?.lon) && typeof h.name === 'string').map((h) => ({ name: h.name.slice(0, 48), lat: h.lat, lon: h.lon })).sort((a, b) => farOf(a) - farOf(b)).slice(0, 12); havenList = { key, list }; if (mine !== seeking) return
    show(list); $('havenSay').textContent = list.length ? '' : 'The map has no harbor with a name near here. Try another place.'
  } catch (e) { if (mine === seeking) $('havenSay').textContent = kept.length ? 'The map didn’t answer, so these are the harbors on this phone.' : navigator.onLine === false || e?.code === 'offline' ? 'You need a signal the first time you sail into a harbor.' : 'The map didn’t answer. Try again in a minute.' }
}
async function pickHaven(h) {
  const mine = ++seeking; $('havenSay').textContent = `Looking at the docks in ${h.name}…`; await new Promise((r) => setTimeout(r, 30))
  let data = havens().find((k) => havenKey(k) === havenKey(h))?.data, bytes = null
  try {
    if (!data) data = await app.harbor(h.lat, h.lon)
    const r = await fetch(`./shore/${pieceOf(h.lat, h.lon)}.bin`); if (r.ok) bytes = new Uint8Array(await r.arrayBuffer()); else if (r.status !== 404) throw Error()
  } catch (e) { if (mine === seeking) $('havenSay').textContent = navigator.onLine === false || e?.code === 'offline' ? 'You need a signal the first time you sail into a harbor.' : 'The map didn’t answer. Try again in a minute.'; return }
  if (mine !== seeking) return
  const good = cleanHarbor(data), open = good && openHarbor(h, bytes, good), was = haven; haven = open
  if (!open || !makeHarbor(hours()[0], today, there, open)) { haven = was; $('havenSay').textContent = `${h.name} has no way in that’s wide enough to sail, or no dock on the map. Try another one.`; return }
  try { store.set('havens', [{ name: h.name, lat: h.lat, lon: h.lon, data }, ...havens().filter((k) => havenKey(k) !== havenKey(h))].slice(0, 5)) } catch { /* then it asks again next time */ }
  $('havens').close(); show('real'); toSheet(); $('start').focus({ preventScroll: true })
}
$('havenClose').onclick = () => $('havens').close()
$('havens').addEventListener('close', () => { if (modeNow() === 'real') renderFar() })   // closed without a harbor: back to what it was
function harborWord() {
  const { a, beat, tight } = course.berth, wide = metric() ? `${Math.round(tight * 2)} meters` : `${Math.round(tight * 2 / 0.3048 / 10) * 10} feet`
  return `${a < 30 ? 'At your berth the wind blows along the dock, so you can stop into it.' : a < 60 ? 'At your berth the wind comes in at an angle, so be ready to stop.' : 'At your berth the wind comes from the side, so come in slowly.'} The narrowest part of the way in is about ${wide}.${beat > 4 ? ' You have to tack in there.' : ''} From OpenStreetMap, with no depths and no other boats. Never for navigation.`
}

/* All the lessons, open in any order */
let picked = false
function pickLesson(key) { lessonKey = key; picked = true; if (state !== 'menu') setState('menu'); show('learn'); toSheet(); $('start').focus({ preventScroll: true }) }
// A chart with a buoy for each lesson. The one that's next has your boat beside it, and all of them are open.
const BUOY = { flag: '<path class="p" d="M20 13V-1"/><path class="f" d="M20 -1v9l10-4.5Z"/>', done: '<path class="b" d="M10 34 14 13h12l4 21Z"/><path class="t" d="M16.5 24.5l3 3 5-6.5"/><path class="w" d="M4 36q4-3 8 0t8 0 8 0 8 0"/>', next: '<path class="b" d="M10 34 14 13h12l4 21Z"/><path class="p" d="M20 13V6"/><circle class="l" cx="20" cy="5" r="3"/><path class="w" d="M4 36q4-3 8 0t8 0 8 0 8 0"/>' }
function openBook() {
  const done = doneLessons(), n = LESSONS.filter((l) => done.has(l.key)).length, next = nextLesson(), back = new Set(dueLessons())
  $('bookCount').textContent = `${n} of ${LESSONS.length} done`; $('bookNext').textContent = `Next: ${lessonOf(next).title.toLowerCase()}`; $('bookNext').onclick = () => { $('book').close(); pickLesson(next) }
  const way = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); way.setAttribute('aria-hidden', 'true'); way.setAttribute('class', 'way')
  $('bookList').replaceChildren(way, ...GROUPS.map((group, g) => {
    const mine = LESSONS.filter((l) => l.group === g), got = mine.filter((l) => done.has(l.key)).length
    return el('section', {}, el('h3', {}, group, el('small', { textContent: got === mine.length ? 'All done' : `${got} of ${mine.length}` })), el('ol', {}, ...mine.map((l) => {
      const i = LESSONS.indexOf(l), on = done.has(l.key), twice = on && back.has(l.key), now = l.key === next && !on, b = el('button', { type: 'button', id: 'lesson-' + l.key, className: on ? 'on' : now ? 'now' : '' })
      const mark = el('span', { className: 'can', innerHTML: `<svg viewBox="0 0 40 40" aria-hidden="true">${on ? BUOY.done : BUOY.next}${twice ? BUOY.flag : ''}</svg>` })
      if (now) mark.append(el('span', { className: 'tiny', innerHTML: TINY }))
      b.append(mark, el('span', { className: 'name' }, el('span', { textContent: `${i + 1}. ${l.title}` }), ...(now ? [el('small', { textContent: `Next. ${l.idea}` })] : twice ? [el('small', { textContent: 'Worth sailing again' })] : [])))
      b.style.setProperty('--x', (0.5 - 0.5 * Math.cos(i * 1.05)).toFixed(3))
      b.setAttribute('aria-label', `${l.title}${twice ? ', worth sailing again' : on ? ', done' : now ? `, next. ${l.idea}` : ''}`)
      b.onclick = () => { $('book').close(); pickLesson(l.key) }
      return el('li', {}, b)
    })))
  }))
  $('book').showModal(); drawWay()
  if (n) $('lesson-' + next)?.scrollIntoView({ block: 'center' })
}
// The dotted line from buoy to buoy, laid through wherever they ended up. It's a full line as far as you've sailed without a gap.
function drawWay() {
  const way = $('bookList').querySelector('.way'), box = $('bookList').getBoundingClientRect(); if (!way || !box.width) return
  way.setAttribute('viewBox', `0 0 ${box.width.toFixed(0)} ${box.height.toFixed(0)}`)
  const at = [...$('bookList').querySelectorAll('.can')].map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height * 0.8 - box.top] })
  const bend = (list) => list.map(([x, y], i) => { if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`; const [a, b] = list[i - 1], m = (b + y) / 2; return `C${a.toFixed(1)} ${m.toFixed(1)} ${x.toFixed(1)} ${m.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` }).join('')
  const done = doneLessons(), first = LESSONS.findIndex((l) => !done.has(l.key)), far = first < 0 ? at.length : first + 1, line = (list, c) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', bend(list)); p.setAttribute('class', c); return p }
  way.replaceChildren(line(at, 'ahead'), ...(far > 1 ? [line(at.slice(0, far), 'sailed')] : []))
}
new ResizeObserver(drawWay).observe($('bookList'))
$('backGo').onclick = () => games.again(dueNow())
$('openBook').onclick = $('book2').onclick = openBook
$('bookClose').onclick = () => $('book').close()

/* Sailing */
function setState(next) {
  const was = state; if (reading) lookUp(''); state = next; free = null; since = performance.now(); resetPace(); if (next !== 'done') omen()
  stage.dataset.state = next; label()
  $('menu').hidden = next !== 'menu'
  $('paused').hidden = next !== 'paused'; $('pausedSay').hidden = !live; $('quit').textContent = live ? 'Leave the race' : 'Back to the dock'; if (next === 'paused' && live) { keepLive(); sayWhere(true) }
  { const help = next === 'paused' && course.port ? helpFor(boat, course, true) : null; $('landAgain').hidden = !help; if (help) $('landAgain').textContent = HELP[help.kind][0] }
  if (next === 'paused') listBoats()
  $('done').hidden = next !== 'done'
  renderScene(); tend()
  if (next === 'race') looked = 0; else sound.sail(null)
  if (next === 'menu') {
    note(''); dispatchEvent(new Event('ashore'))
    if (deck?.weary) { seas.drop(Runs.WEARY); otherSea() }
    // Ashore the sea is always the 3D one. The chart is for the sail you picked it for.
    if (flat === 'sail') flat = ''
    if (deck) { if (stage.dataset.view !== 'water') showWater() } else if (!deckLoading && wants3d() && shown) loadWater()
  }
  if (next === 'race' && was === 'menu' && flat) showChart()
  // The page under the water can't be reached while you sail, with the Tab key either.
  const out = next === 'race' || next === 'paused'; document.documentElement.style.overflow = out ? 'hidden' : ''; for (const e of document.querySelectorAll('main,body>footer')) e.inert = out
  if (next === 'menu' && was !== 'menu') toSheet()   // back from the water you go on where you were, not through the opening again
  stayAwake()
}
// The screen stays on while you sail, also when your thumbs are still. Ashore the phone does as it always does.
let awake = null
async function stayAwake() {
  if (state !== 'race') { awake?.release().catch(() => {}); awake = null; return }
  try { const lock = await navigator.wakeLock?.request('screen'); if (state === 'race' && !awake) awake = lock ?? null; else lock?.release() } catch { /* the battery is low, or the phone can't */ }
}
// How well it went, from 1 to 3: all the way round, the clock, and a tidy sail. In a harbor: landing, no bumps, and the clock. The log calls it pennants.
const starsNow = () => course.port ? 1 + (boat.knocks || boat.aground || boat.tows ? 0 : 1) + (boat.t <= par ? 1 : 0) : S.stars(boat, par)
function place0() { boat = S.newBoat(course); trail = []; record = []; input = { tiller: 0, sheet: course.start.stopped ? 0.12 : 0.62 }; chart.reset(); deck?.restart(); clock += 20 }
// Behind the menu a steady helmsman sails today's course, or the realistic one.
function demo() {
  const keep = course
  if (course.lesson) {
    const sea = S.makeCourse(today)
    sea.spot = spotFor(sea.key, sea.from); sea.blocked = (x, z) => blocked(sea.spot, x, z); sea.green = keep.green
    sea.quiet = true   // no marks behind a lesson's card: these would be the daily course's, not its own
    course = sea
  }
  stageCourse = course; repaint()
  place0(); look(); helm = S.autopilot(); ghost = null; boat.reef = !!course.reefed; boat.reefing = +boat.reef
  course = keep
}
function dock() {
  endLive(); tourOver(); const now = dayNow(); if (now !== today) refreshDay(now)
  setState('menu'); if (course.lesson) lessonKey = doneLessons().has(course.key) ? nextLesson(course.key) : course.key; setCourse(); demo(); renderMenu(); $('note').textContent = ''
}

// The best lap somebody else has sailed today.
function rival() {
  const best = (who === 'both' ? [] : mates()).filter((m) => lap(m)?.ms).sort((a, b) => lap(a).ms - lap(b).ms)[0]
  return best ? { name: nameOf(best), ms: lap(best).ms } : null
}
let outings = 0   // sails since the page opened
// For whoever counts (app/tally.js): what was started or finished, and nothing else.
const tally = (did, what) => dispatchEvent(new CustomEvent('tally', { detail: [did, what] }))
const sailing = () => live ? 'race' : dared() ? 'dare' : course.lesson ? 'lesson-' + course.key : !course.real ? 'daily' : course.port ? 'harbor' : past ? 'past' : 'realistic'
function start() {
  if (!who) return
  outings++
  const now = live?.date ?? dayNow()
  if (now !== today) refreshDay(now)
  tourAt = -1; roams = touring ? S.autopilot() : null; back = false; applyOptions(); setCourse(); if (live) { live.course = course; live.from = L.startAt(course, -live.side); course.start = L.startAt(course, live.side) } stageCourse = course; repaint(); place0(); helm = null; stick = 0
  if (shows('both')) input.jib = input.sheet
  allTwo = shows('both'); hold(course.key === 'both' ? 'jib' : 'main')
  // Race the best lap somebody else has sailed today, or your own.
  const rivals = (live || course.steps || course.real ? [] : people()).filter((n) => Array.isArray(lap(n)?.track)).sort((a, b) => (a === who) - (b === who) || lap(a).ms - lap(b).ms)
  ghost = course.steps ? null : dared() ? { name: dare.name || 'Your friend', track: dare.track, step: dare.step, dare: true } : rivals[0] ? { name: rivals[0] === 'both' ? 'Last lap' : nameOf(rivals[0]), track: lap(rivals[0]).track } : again() ? { name: 'You, before', track: past.sail.track, step: past.sail.step } : null
  applyOptions(); showInput(); resetCall(); renderAct(); renderTask(); reefSaid = 0
  coached = ''; coachAt = 0; scold = 0; worded('coach', '')   // what the coach said on the last sail stays there
  window.getSelection?.()?.removeAllRanges(); fingers.clear(); held = false; steerTo = 0
  if (!course.steps && (live ? live.risk : options.risk !== false)) boat.risk = S.risks(course.date ?? today)
  putBoats(); if (live) putLive()
  splits = live ? [] : dared() ? lapSplits(course, dare.track, dare.step) : parSplits(course, par); gapSaid = ''; gapTill = 0
  showGauges(); setState('race'); if (!course.tour) tally('start', sailing())
  if (!live) flash(course.start.stopped ? 'In irons' : course.steps ? course.title : 'Cast off')
}
// The gap to the time to beat: at each mark it takes the clock's place for a moment.
let splits = [], gapSaid = '', gapTill = 0
function sayGap() { const at = splits[boat.next - 1]; if (at == null) return; gapSaid = gapWord(boat.t, at); gapTill = boat.t + SHOWN }
function refreshDay(date) { today = date; setCourse(); renderLog(); renderPicks() }

// Touch the page only when the words change. Rewriting them 60 times a second costs battery.
/* The sailing words in a line, each one a tap away from what it means. The boat waits while you read, except in a live race. */
let reading = ''
const worded = (id, line) => { const n = $(id); if (n.textContent !== line) n.replaceChildren(...glued(pieces(line)).map((p) => {
  if (typeof p === 'string') return p
  const word = el('button', { type: 'button', className: 'word', textContent: p.text, name: p.name, ariaExpanded: 'false', title: 'What’s this?' }); return p.tail ? el('span', { className: 'glue' }, word, p.tail) : word
})) }
function lookUp(name) {
  reading = name === reading ? '' : name; $('means').hidden = !reading
  if (reading) $('means').replaceChildren(el('b', { textContent: `${reading}: ` }), MEANS.get(reading), el('small', { textContent: live ? 'Tap to close' : 'The boat waits. Tap to sail on.' }))
  for (const w of stage.querySelectorAll('.word')) w.ariaExpanded = String(w.name === reading)
}
const put = (id, text) => { const n = $(id); if (n.textContent !== text) n.textContent = text }
let flashTimer
function flash(text) {
  $('flash').textContent = text
  $('flash').className = 'on'
  clearTimeout(flashTimer)
  flashTimer = setTimeout(() => $('flash').classList.remove('on'), 1300)
}
const EVENTS = {
  tack: 'Tacked', 'called-tack': 'Helm’s a-lee! Clean tack', jibe: 'Jibe-ho! Under control', 'crash-jibe': 'Duck! Haul in before you jibe', mark: 'Mark rounded', aground: 'Aground! Five seconds lost', step: 'Good', again: 'Once more',
  scramble: 'Nobody was ready!', overboard: 'Man overboard!', rescued: 'Got them', 'picked-up': 'They’re safe', rail: 'Rail in the water', 'round-up': 'The rudder let go', knockdown: 'Knocked flat',
  knock: 'Bump!', shove: 'The crew pushes you off', lines: 'Line ashore!', docked: 'You’re docked', missed: 'Past it', furl: 'Jib rolled up',
  bump: 'You touched!', circle: 'All the way round', 'gave-way': 'Passed well clear', forced: 'They had to turn', ahead: 'Too close in front!', doubt: 'Five short blasts!',
}
// In the first lesson there is only one thing to think about: where the mark is.
function lookout() {
  if (boat.freeing) return ['irons', 'You’re pointing at the wind and stopped. The crew holds the jib out to push the bow round. Tiller in the middle.']
  if (boat.pinch > 0.15) return ['pinch', 'Too close to the wind. Turn away from the shaded zone.']
  const off = S.norm(S.bearingTo(boat, S.goalOf(boat, course)) - boat.h)
  if (Math.abs(off) < 12) return ['on', 'Right at it. Let the tiller come back to the middle.']
  const push = (off > 0) === options.wheel ? 'right' : 'left'
  return ['turn-' + push, `The mark is off to the ${off > 0 ? 'right' : 'left'}. ${options.wheel ? 'Turn' : 'Push the tiller'} ${push}.`]
}
let coached = '', coachAt = 0, scold = 0
const RESCUE = { say: 'Man overboard! Shout, throw something that floats, and come back to stop beside them, under 1 knot.' }
// A lesson says one thing at a time, with a bar for the ones you have to hold.
function renderTask() {
  if (course.tour) tourOn()
  const step = boat.risk?.rescue ? RESCUE : boat.owes ? { say: CIRCLE } : live ? { say: live.line } : course.steps?.[boat.stage]
  $('task').hidden = !step; $('taskText').ariaLive = live && !boat.owes ? 'off' : 'polite'
  if (step) stage.dataset.task = boat.risk?.rescue || boat.owes ? 'now' : ''; else delete stage.dataset.task
  if (step) worded('taskText', options.wheel && step.wheel || step.say)
  $('taskBar').style.setProperty('--done', `${Math.round((boat.progress ?? 0) * 100)}%`)
}
const berthLeft = () => { const d = Math.hypot(course.berth.x - boat.x, course.berth.z - boat.z); return d < 3 ? 'At your berth' : `Berth ${metric() ? `${Math.round(d)} m` : `${Math.round(d / 0.3048 / 10) * 10 || 10} ft`}` }
// On a longer way round the next mark can be out of sight, so it says how far there's left.
const markLeft = () => { const i = Math.min(boat.next, course.marks.length - 1), m = course.marks[i], d = Math.hypot(m.x - boat.x, m.z - boat.z); return !course.far || course.far === 'short' ? `Mark ${i + 1} of ${course.marks.length}` : `${i + 1} of ${course.marks.length}, ${metric() ? `${Math.max(10, Math.round(d / 10) * 10)} m` : `${Math.max(50, Math.round(d / 0.3048 / 50) * 50)} ft`}` }
/* A made-up boat on the radio takes the place of the tip, until you've answered. What can't wait goes first. */
function renderAir(wait = false) {
  const A = state === 'race' && !wait && !boat.risk?.rescue ? boat.traffic?.air : null
  $('air').hidden = !A; if (!A) return
  put('airOn', A.answer ? 'You say' : `Channel ${A.channel}`); put('airSays', A.answer ? `“${A.answer.says}”` : `“${A.says}”`)
  put('airThen', A.answer?.then ?? ''); $('air').lastElementChild.hidden = !!A.answer
  A.answers.forEach((a, i) => put(`air${i}`, a.word))
}
const answerAir = (i) => { const said = reply(boat, i); if (said) { look(); hud() } }
function hud() {
  put('leg', boat.risk?.rescue ? 'Overboard' : boat.owes ? 'One circle' : course.steps ? `Step ${Math.min(boat.stage + 1, course.steps.length)} of ${course.steps.length}` : course.berth && boat.next === course.marks.length - 1 ? berthLeft() : markLeft())
  renderTask()
  put('clock', live && live.t < 0 ? `−0:${pad(Math.ceil(-live.t))}` : gapSaid && boat.t < gapTill ? gapSaid : clockText(boat.t))
  $('clock').toggleAttribute('data-gap', !!gapSaid && boat.t < gapTill)
  put('speed', `${Math.max(0, boat.v).toFixed(1)} kn`)
  put('how2', course.strong ? `heel ${Math.round(Math.abs(boat.heel))}°` : S.pointOfSail(boat.a).toLowerCase())
  let [key, line] = course.tour ? [] : S.coach(boat, course)
  if (course.tour) { const step = course.steps[boat.stage]; [key, line] = step && boat.tried === step.lit ? ['did ' + step.lit, step.then] : ['quiet', ''] }
  else if (!shows('sheet')) [key, line] = lookout()
  const step = course.steps?.[boat.stage], hint = step?.tip?.(boat, boat.memo ?? {}, course, !!options.wheel)
  if (hint) [key, line] = ['hint', hint]
  // While a step asks for something else than a mark, a sail in trim is no reason for praise.
  else if (key === 'good' && step && step.mark === undefined) line = ''
  if (course.quiet) [key, line] = ['quiet', '']
  // Nobody has been warned: the button says so while there's still time.
  const warn = !!boat.risk?.warn, on = $('call').dataset.on
  if (warn && !on) { $('call').dataset.on = 'warn'; $('callWhy').textContent = 'Nobody’s been warned' } else if (!warn && on === 'warn') resetCall()
  // At the berth, stopping head to wind is what you came to do, so the harbor's own words win there.
  const landing = course.berth && boat.next === course.marks.length - 1 && Math.hypot(course.berth.x - boat.x, course.berth.z - boat.z) < 45
  if (landing !== atBerth) { atBerth = landing; showAgain() }
  if (course.port && (landing || !['irons', 'broach', 'warn'].includes(key))) { const say = pilot(boat, course); if (say) [key, line] = say }
  if (boat.traffic?.tip && !['irons', 'broach', 'warn'].includes(key)) [key, line] = boat.traffic.tip
  if (boat.note && boat.t < scold) [key, line] = ['note', boat.note]
  if (on === 'asked') [key, line] = ['hint', 'Your crew is ready. Tap the line again, then turn.']
  const h = (boat.h * Math.PI) / 180
  if ((course.port && helpFor(boat, course)?.kind) !== offered) showAgain()
  if (!course.harbor && [40, 75].some((d) => course.blocked(boat.x + d * Math.sin(h), boat.z + d * Math.cos(h)))) [key, line] = ['shore', 'Shallow water ahead. Turn away from the shore.']
  if (key !== coached && boat.t - coachAt > (course.tour ? 0 : key === 'irons' || key === 'shore' || key === 'warn' || key === 'broach' || key === 'away' || key === 'note' || key === 'giveway' || key === 'standon' || key === 'hint' || key === 'good' ? 0.8 : 1.6)) {
    coached = key; coachAt = boat.t
    worded('coach', course.blind && ['luff', 'tight', 'good', 'groove'].includes(key) ? '' : line)
  } else if (key === coached && $('coach').textContent && $('coach').textContent !== line) worded('coach', line)
  // On a phone, advice you have had time to read makes room for the view.
  $('coach').classList.toggle('gone', tight.matches && !course.steps && boat.t - coachAt > 5 && !['irons', 'shore', 'heel', 'giveway', 'standon'].includes(coached) && !boat.risk?.rescue)
  if (asideOn && !EASY.includes(coached)) note('')
  renderAir(['shore', 'irons', 'broach'].includes(coached))
  const spot = !course.blind
  $('spot').hidden = !spot || boat.a < 40
  $('spot').style.setProperty('--at', (1 - S.sheetFor(boat.ideal)) * 100 + '%')
  const ready = boat.t < boat.calledUntil
  if (!ready && $('call').dataset.on === 'ready') resetCall()
}
function resetCall() { delete $('call').dataset.on; $('callWord').textContent = 'Ready about?'; $('callWhy').textContent = 'Warn the crew before you tack'; showLines() }
function callTack() {
  if (state !== 'race' || !shows('call')) return
  if ($('call').dataset.on !== 'ready') sound.play('click')
  if (who === 'both' && [undefined, 'warn'].includes($('call').dataset.on)) {
    $('call').dataset.on = 'asked'; $('callWord').textContent = 'Crew: “Ready!”'; $('callWhy').textContent = 'Tap again, then turn'; showLines()
    return
  }
  $('call').dataset.on = 'ready'; $('callWord').textContent = 'Helm’s a-lee'; $('callWhy').textContent = 'Now turn through the wind'; showLines()
  boat.calledUntil = boat.t + 9; handled('call'); if (boat.t >= glanced && boat.t - glanced < 8) { boat.looked = (boat.looked ?? 0) + 1; glanced = -99 }
}
// The second button: a reef, or a jib left cleated for heaving to.
let atBerth = false, lines
function showLines() {
  const jib = shows('jib'), kind = shows('again') ? '' : jib ? 'jib' : stands('reef') ? 'reef' : ''
  lines?.set({ kind, on: !!kind && (jib ? boat.jib === 'held' : !!boat.reef), free: +['asked', 'ready'].includes($('call').dataset.on) * +(boat?.jib !== 'held') })
}
const HELP = { again: ['Land again', 'From a little way back, for 20 seconds'], tow: ['Take a tow', 'To just before your berth, for a minute'] }
/** Help on the way in: another try at the landing, or a tow. It's on the second button when things go wrong, and always under Pause. */
let offered
function showAgain() { const on = (offered = course.port && helpFor(boat, course)?.kind), list = stage.dataset.shows.split(' ').filter((s) => s !== 'again'); stage.dataset.shows = [...list, ...(on ? ['again'] : [])].join(' '); renderAct() }
function landAgain() {
  const help = course.port && helpFor(boat, course, true); if (!help) return
  takeHelp(boat, course, help, S); boat.risk &&= S.risks(course.date ?? today)
  trail = []; coached = ''; scold = 0; chart.reset(); deck?.restart(); showAgain(); flash(help.kind === 'tow' ? 'The harbor launch lets you go here' : 'Once more'); if (state === 'paused') setState('race')
}
function renderAct() {
  if (shows('again')) { $('actWord').textContent = HELP[offered][0]; $('actWhy').textContent = HELP[offered][1]; $('act').setAttribute('aria-pressed', 'false'); delete $('act').dataset.on; return showLines() }
  const jib = shows('jib'), on = jib ? boat.jib === 'held' : boat.reef
  const reef = jib ? null : course.tour && !boat.reef ? { now: shows('reef') ? 'go' : 'later', word: 'Reef', why: shows('reef') ? 'Haul it down' : '' } : S.reefWord(boat)
  $('actWord').textContent = jib ? (on ? 'Jib held' : 'Leave the jib') : reef.word
  $('actWhy').textContent = jib ? (on ? 'Tap to let it go' : 'Keep it cleated in the tack') : reef.why
  if (jib) delete $('act').dataset.on; else $('act').dataset.on = reefIs = reef.now
  $('act').setAttribute('aria-pressed', String(on)); showLines()
}
function act() {
  if (state === 'race' && shows('again')) return landAgain()
  if (state !== 'race' || !(shows('jib') || shows('reef'))) return
  if (shows('jib')) S.holdJib(boat)
  else if (boat.drive > S.EMPTY) return flash('Let the sheet out first')
  else { boat.reef = !boat.reef; reefSaid = 0; sound.play(boat.reef ? 'reef' : 'hoist'); if (boat.reef) handled('reef') }
  renderAct()
}
// Once the reefed sail is full again, say what it did. The numbers are this very moment's, with and without the reef.
let reefSaid = 0, reefIs = ''
function reefWord(dt) {
  if (shows('reef') && !shows('jib') && !shows('again') && !course.tour && S.reefWord(boat).now !== reefIs) renderAct()   // what it says follows the wind and the sheet
  if (!boat.reef || !stageCourse.strong || reefSaid < 0) return
  reefSaid = boat.reefing === 1 && boat.drive > 0.85 && boat.a < 110 && Math.abs(boat.heel) > 5 ? reefSaid + dt : 0
  if (reefSaid < 2) return
  const now = Math.round(Math.abs(boat.heel)), full = Math.round(Math.min(42, now / S.EASED))
  reefSaid = -1; boat.note = `The reef works: ${now}° of heel instead of ${full}°.${full > 20 ? ' The tiller pulls less too.' : ''}`; scold = boat.t + 6; coached = ''
}
// In a race a touch never turns into a click, so buttons answer the finger itself.
// Mouse, keyboard and screen readers still click.
let touched = 0
function press(id, act, ready = () => state === 'race') {
  $(id).addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && ready()) { touched = e.timeStamp; act() } })
  $(id).addEventListener('click', (e) => { if (e.timeStamp - touched > 700 || !touched) act() })
}
// The jib sheet comes off its cleat when you warn the crew, unless you leave the jib made fast. The reef is a line you haul down.
const canReef = () => shows('jib') || !(boat.drive > S.EMPTY)
lines = createLines({ call: $('call'), act: $('act'), ready: () => state === 'race', calls: callTack, acts: act, may: canReef, tick: () => sound.play('click'), calm })
press('air0', () => answerAir(0)); press('air1', () => answerAir(1))

function finish() {
  sound.play('done'); if (course.tour) return toured()
  tally('finish', sailing())
  const n = starsNow(), trim = S.trimScore(boat), ms = Math.round(boat.t * 1000)
  hadThen = Rk.badges(entries(), who)
  if (!course.lesson) store.set('finished', store.get('finished', 0) + 1)
  const warn = options.brack === false ? null : Pel.warning({ ...tempt(), mobs: boat.risk?.mobs, broaches: boat.risk?.broaches, crashes: boat.crashes })
  if (warn) store.set('warned', store.get('warned', 0) + 1)
  brack({ lesson: !!course.lesson, mobs: boat.risk?.mobs, broaches: boat.risk?.broaches, crashes: boat.crashes, aground: boat.aground, touched: boat.circles, port: !!course.port, knocks: boat.knocks, tows: boat.tows, tight: boat.tight > boat.loose, looked: boat.looked, tacks: boat.tacks, called: boat.called, trim, pennants: n, t: boat.t, par, kn: course.hour?.kn ?? course.wind.speed, flow: course.hour ? Math.abs(course.water.v) : 0, night: (course.sky?.height ?? 90) < -6 }, warn ?? undefined)
  const other = dared(), counts = !other || other.date === today   // a lap on another day's course isn't today's
  if (!course.lesson && counts) {   // what this sail showed goes on the day's own line, since a lap that's beaten is replaced
    const id = `${today}-feat-${who}`, did = Rk.shown(boat, { trim, two: allTwo, pennants: n, beat: !!par && boat.t <= par, dark: (course.sky?.height ?? 90) < -6, ...(course.real ? { knots: course.hour.kn, flow: Math.abs(course.water.v) } : {}) }), old = log.get(id)?.did ?? []
    if (did.some((d) => !old.includes(d))) save(id, { date: today, kind: 'feat', who, did: [...new Set([...old, ...did])] })
  }
  $('brackWho').textContent = calledMe() ? `${Pel.NAME}, to ${calledMe()}` : Pel.NAME
  pokes = 0; dareLink = ''; lapPic = null; setState('done'); showStep('got')
  const lesson = course.lesson
  $('toHow').hidden = !!lesson
  $('again').className = lesson ? '' : 'main'
  if (lesson) {
    $('versus').hidden = true
    $('result').textContent = course.learned
    $('line').textContent = `On the real boat: ${course.aboard}`
    earn(save(`${today}-lesson-${course.key}-${who}`, { date: today, kind: 'lesson', who, lesson: course.key, ms }))
    const left = LESSONS.filter((l) => !doneLessons().has(l.key)).length, key = nextLesson(course.key)
    $('next').textContent = left || dueLessons().length ? `Next: ${lessonOf(key).title.toLowerCase()}` : 'Sail in realistic conditions'
    ask()
    return
  }
  $('result').textContent = n === 3 ? 'Shipshape' : par && boat.t <= par ? 'Beat the clock' : 'You made it round'
  if (course.port) $('result').textContent = n === 3 ? 'Docked, and shipshape' : `You’re docked in ${course.port.name}`
  $('line').textContent = par ? `${clockText(boat.t)}, against ${clockText(par)} to beat.` : `${clockText(boat.t)}, in conditions that beat our own helmsman.`
  const bits = course.port ? [] : [allTwo ? `Both sails in trim ${trim}% of the time.` : `Sail in trim ${trim}% of the time.`], two = allTwo ? { two: true } : {}
  const slips = who ? A.slips(boat).map((id) => id.slice(7)).filter((k) => doneLessons().has(k)) : []; for (const k of slips) noteAgain('lesson:' + k, false)
  if (boat.tacks) bits.push(boat.called ? `${boat.called} of ${boat.tacks} tacks called.` : `${boat.tacks} ${boat.tacks === 1 ? 'tack' : 'tacks'}, none called. Tap “Ready about?” first and you keep more speed.`)
  if (boat.crashes) bits.push(`${boat.crashes === 1 ? 'One jibe' : `${boat.crashes} jibes`} got away from you.`)
  if (boat.risk?.mobs) bits.push(boat.risk.mobs === 1 ? 'Someone went in the water, and you got them back.' : `${boat.risk.mobs} times someone went in the water. You got them all back.`)
  if (boat.risk?.broaches) bits.push(`The boat turned into the wind by herself ${boat.risk.broaches === 1 ? 'once' : boat.risk.broaches + ' times'}. Ease or reef sooner.`)
  if (boat.traffic) bits.push(T.summary(boat.traffic))
  if (boat.circles) bits.push(`${boat.circles === 1 ? 'One circle' : `${boat.circles} circles`} for a touch. Racers turn twice.`)
  if (course.port) bits.push(boat.knocks ? `${boat.knocks === 1 ? 'One bump' : `${boat.knocks} bumps`}, and ten seconds for ${boat.knocks === 1 ? 'it' : 'each'}.` : 'Not a scratch.')
  if (course.port && boat.tows) bits.push('The harbor launch gave you a tow. In that wind, most people start the engine.')
  if (course.port && boat.tries) bits.push(`${boat.tries === 1 ? 'Once' : `${boat.tries} times`} you came round and landed again. That’s what good sailors do.`)
  if (boat.aground) bits.push(`Aground ${boat.aground === 1 ? 'once' : boat.aground + ' times'}.`)
  if (n < 3 && course.port) bits.push(boat.knocks || boat.aground || boat.tows ? 'Sail all the way in and touch nothing but your own dock, for 5 more points.' : 'Beat the clock for 5 more points.')
  else if (n < 3) bits.push(boat.t > par ? 'Beat the clock for 5 more points.' : trim < 75 ? 'Keep the sail in trim 75% of the time for 5 more points.' : 'The same with nothing going wrong gives 5 more points.')
  if (slips.length) bits.push(`${slips.map((k) => `“${lessonOf(k).title}”`).join(' and ').replace(/ and (?=.* and )/g, ', ')} ${slips.length === 1 ? 'comes' : 'come'} back tomorrow.`)
  $('detail').replaceChildren(...bits.filter(Boolean).map((b) => el('li', { textContent: b })))
  if (course.real) {
    const w = course.water, set = Math.abs(w.v).toFixed(1)
    bits.push(`${course.hour.own ? 'You set the weather yourself. ' : ''}Wind ${C.windWord(course.hour)}, current ${w.known === false ? 'unknown' : w.slack ? 'slack' : `${set} knots`}, waves about ${heightWord(heightOf(course.sea), metric())}.${course.hour.kn > 13 && !boat.reef ? ' A reef would have made this easier.' : ''}`)
  }
  const before0 = again(), race = before0 ? { name: 'your earlier sail', ms: before0.ms } : course.real || live ? null : other ? { name: other.name || 'your friend', ms: other.ms } : rival(), gap = race ? Math.round((ms - race.ms) / 1000) : 0
  $('versus').hidden = !race
  $('versus').textContent = !race ? '' : gap === 0 ? `Dead heat with ${race.name}.` : `${Math.abs(gap)} ${Math.abs(gap) === 1 ? 'second' : 'seconds'} ${gap < 0 ? 'ahead of' : 'behind'} ${race.name}.`
  if (course.real) {
    // The best one of the day stays, like the daily course.
    const old = log.get(`${today}-real-${who}`), entry = { date: today, kind: 'real', who, ms, par, pennants: n, trim, kn: course.hour.kn, from: course.from, flow: Math.round(course.water.v * 10) / 10, ...(course.hour.own ? { own: true } : {}), ...(course.port ? {} : { far: course.far ?? 'short', miles: Math.round(milesOf(course) * 10) / 10 }), ...two }
    earn(better(entry, old, P.worth) ? save(`${today}-real-${who}`, entry) : 0); keepSail(ms)
    $('detail').replaceChildren(...bits.filter(Boolean).map((b) => el('li', { textContent: b }))); ask(); $('copy').textContent = 'Copy result'
    return
  }
  if (live) finishLive(ms)
  if (other) $('result').textContent = gap < 0 ? `You beat ${other.name || 'your friend'}` : gap === 0 ? 'A dead heat' : `${other.name || 'Your friend'} still leads`
  showDare(other, gap, ms)
  const before = lap(who)
  // The fastest lap of the day stays, and so do the most pennants, so a fast and messy one never takes points away.
  const now = best({ date: today, kind: 'lap', who, ms, par, pennants: n, trim, tacks: boat.tacks, called: boat.called, ...two, track: record }, before)
  earn(counts && now !== before ? save(lapId(who), now) : 0)
  ask(); $('again').textContent = live ? 'Race again' : 'Sail it again'; if (live) renderLive()
  $('copy').textContent = 'Copy result'; omen()
}
/** All the controls tried. It gives no points and stands in no log: lesson 1 is where the sailing starts. */
function toured() {
  const first = nextLesson() === 'steer'; setState('done'); showStep('got')
  for (const id of ['versus', 'earned', 'brack', 'toQuiz', 'toHow', 'again', 'book2']) $(id).hidden = true
  $('ashore').hidden = false; $('result').textContent = course.learned
  $('line').textContent = first ? 'In lesson 1 you steer, and the crew has the sail. It’s yours from lesson 2.' : 'You can see them again in Settings.'
  $('next').textContent = first ? 'Start lesson 1' : `Next: ${lessonOf(nextLesson()).title.toLowerCase()}`
}
// One thing at a time: what you did, or the quick question, or how it went. The buttons below stay where they are.
function showStep(which, focus = false) {
  $('done').dataset.step = which; for (const id of ['got', 'quiz', 'how']) $(id).hidden = id !== which
  const got = which === 'got', lesson = !!course.steps; $('toQuiz').hidden = course.key === 'steer'   // after the very first one there's enough to look at
  $('again').hidden = !got; $('next').hidden = !got || !lesson; $('book2').hidden = !got || !lesson || !!course.plain; $('ashore').hidden = !got || lesson; $('back').hidden = got; $('dare').hidden = !got || !dareLink
  $('done').scrollTop = 0; scrollTo(0, 0)
  if (focus) $(which).querySelector('h2').focus({ preventScroll: true })
}
$('toQuiz').onclick = () => { showStep('quiz', true); sawIt() }; $('toHow').onclick = () => showStep('how', true); $('back').onclick = () => showStep('got', true)
// Every question comes round once before one comes back, except those you missed: see ask.js.
let asked = null, asking = null   // the walk picks its own
const askedYet = () => Ask.moved(store.get('asked', null), QUESTIONS)
const sawIt = () => { if (asking && !walks) store.set('asked', Ask.seen(askedYet(), asking)) }
function ask() {
  const own = QUESTIONS[course.key]
  asking = asked === null ? Ask.pick(askedYet(), Ask.line(course.key, QUESTIONS, QUIZ, LESSONS.map((l) => l.key), doneLessons())) : own[asked % own.length]
  const [q, choices, why] = asking
  $('ask').textContent = q; $('why').textContent = $('why').className = $('back').className = ''; $('toQuiz').textContent = 'One quick question'
  const order = choices.map((c, i) => [c, i]).sort((a, b) => S.seeded(today + a[0])() - S.seeded(today + b[0])())
  $('answers').replaceChildren(...order.map(([text, i], n) => {
    const b = el('button', { type: 'button', id: 'answer-' + n, textContent: text })
    if (walks && i === 0) b.dataset.right = ''
    b.onclick = () => {
      sound.play(i ? 'wrong' : 'right')
      if (i !== 0) { if (!walks) store.set('asked', Ask.missed(askedYet(), asking)); b.className = 'wrong'; b.disabled = true; b.append(el('small', { textContent: 'Not this one' })); $('why').className = 'unseen'; $('why').textContent = 'Not that one. Try again.'; return }
      // The other answers make room, so the reason stands where you're looking.
      b.className = 'right'; b.disabled = true; for (const other of $('answers').children) other.hidden = other !== b
      $('why').className = ''; $('why').textContent = `Right. ${why}`; $('why').scrollIntoView({ block: 'nearest' })
      $('back').className = 'main'; $('toQuiz').textContent = 'Question answered'
    }
    return b
  }))
}
// Your lap goes into the link itself, so the friend who opens it needs no account and no server knows about it.
function showDare(other, gap, ms) {
  const link = live || !app ? null : Dare.pack({ date: course.date, ms, track: record, name: calledMe() ?? '', two: allTwo })
  dareLink = link ? `${homeNow()}/race#dare=${link}` : ''; dareTime = clockText(boat.t)
  $('dare').hidden = !link; $('copy').hidden = !!link; $('dare').textContent = !other ? 'Send your lap' : gap < 0 ? 'Dare them back' : 'Send your lap'
  if (!link) return
  $('again').className = ''
  // Drawn now, because a phone only opens its share sheet right at the tap.
  const mine = dareLink; lapPic = null
  lapFile({ track: record, marks: course.marks, title: course.title, time: dareTime, wind: C.count(course.wind.speed, 'knot'), place: homeNow().replace(/^https?:\/\//, ''), red: bled }).then((f) => { if (mine === dareLink) lapPic = f }, () => {})
}
// A phone sends the picture and the link through its own share sheet. On a computer you get both to copy.
const dareText = () => `I sailed this in ${dareTime} on Daily sail. Can you beat that? My boat sails beside yours. ${dareLink}`
$('dare').onclick = () => {
  const text = dareText(), files = lapPic && [lapPic], sent = (e) => { if (e?.name !== 'AbortError') showLap() }
  if (small && files && navigator.canShare?.({ files, text })) navigator.share({ files, text }).catch(sent)
  else if (small && navigator.share) navigator.share({ text }).catch(sent)
  else showLap()
}
let lapUrl = ''
function showLap() {
  URL.revokeObjectURL(lapUrl); lapUrl = lapPic ? URL.createObjectURL(lapPic) : ''; $('lapPic').hidden = $('lapCopy').hidden = !lapPic; if (lapPic) $('lapPic').src = lapUrl
  $('lapPic').alt = `Your lap on the chart, ${dareTime}, and “Can you beat it?”`; $('lapSay').textContent = ''; $('lapLink').textContent = 'Copy the link'; $('lapCopy').textContent = 'Copy the picture'; $('lapBox').showModal()
}
$('lapLink').onclick = () => navigator.clipboard.writeText(dareText()).then(() => { $('lapLink').textContent = 'Link copied' }, () => { $('lapSay').textContent = 'This browser can’t copy it.' })
$('lapCopy').onclick = () => navigator.clipboard.write([new ClipboardItem({ 'image/png': lapPic })]).then(() => { $('lapCopy').textContent = 'Picture copied' }, () => { $('lapSay').textContent = 'This browser can’t copy a picture. Press it with the right button to save it.' })
$('lapClose').onclick = () => $('lapBox').close()
$('copy').onclick = () => {
  const text = `Daily sail, ${course.hour?.own ? 'in weather I set myself' : course.title.toLowerCase()}: ${clockText(boat.t)} in ${C.count(course.wind.speed, 'knot')}, sail in trim ${S.trimScore(boat)}%. Your turn.`
  navigator.clipboard.writeText(text).then(() => { $('copy').textContent = 'Copied' }, () => { $('copy').textContent = 'Couldn’t copy' })
}
$('start').onclick = () => { sound.ready(); if (modeNow() === 'race') atStart(); else cast() }
$('again').onclick = () => { sound.ready(); if (!live) return cast(); dock(); ready(true) }
$('next').onclick = () => {
  if (course.tour) { const key = nextLesson(); setState('menu'); pickLesson(key); return key === 'steer' ? cast() : undefined }
  if (doneLessons().size >= LESSONS.length) { setState('menu'); return show('real') }
  pickLesson(nextLesson(course.key))
}
$('quit').onclick = $('skip').onclick = dock
// Opened by hand it comes into sight whole, clear of the main button at the foot.
$('ways').querySelector('summary').onclick = () => { $('ways').dataset.asked = ''; setTimeout(() => $('ways').open && $('ways').scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' }), 30) }
$('controlsGo').onclick = $('controlsToo').onclick = tryControls
$('ashore').onclick = () => { dock(); if (app && !app.me && !walks && store.get('name', null) === null) askName() }
$('landAgain').onclick = landAgain
press('pause', () => { if (state === 'race') { setState('paused'); $('resume').focus({ preventScroll: true }) } })
$('resume').onclick = () => { applyOptions(); setState('race') }
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'race') setState('paused'); else if (!document.hidden) { since = returned = performance.now(); resetPace(); wire?.fresh() } tend() })
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => look(), true)

/* Controls: two pointers at once, or the keyboard */
function applyOptions() {
  options.wheel = $('opt-wheel').checked; options.two = $('opt-two').checked
  options.daylight = $('opt-day').checked; options.gentle = $('opt-gentle').checked; if (deck) deck.gentle = options.gentle
  store.set('options', options); showMini(); showControls()
  if (stageCourse && !stageCourse.steps) { stageCourse.sky = skyOf(stageCourse); repaint() }
  // The daily course and Realistic only. Lessons stay gentle.
  options.brack = $('opt-brack').checked
  options.risk = $('opt-risk').checked; store.set('options', options)
  if (boat && state !== 'menu' && !course.steps && !live) { if (!options.risk) { boat.others = boat.others.filter((o) => o !== S.swimmer(boat)); boat.risk = null; if (boat.owes) { boat.owes = null; boat.progress = 0 } } else boat.risk ??= S.risks(stageCourse.date ?? today) }
  // Turned on or off in the middle of a sail: the jib goes on from where it was.
  if (input && state !== 'menu') { input.jib = shows('both') ? input.jib ?? input.sheet : null; if (!shows('both')) hold('main') }
  $('helmName').textContent = options.wheel ? 'Wheel' : 'Tiller'
  $('helmHint').textContent = options.wheel ? 'Right turns right' : 'Push right, bow goes left'
}
// Settings are one screen, from the page and from Pause. A switch works at once and is remembered.
// Silent Mode gets a switch of its own where the phone can do it, because it costs your music.
function showSound() {
  const can = sound.canLoud || walks, on = options.sound, silent = can && options.silent
  $('opt-sound').checked = on
  $('silentBox').hidden = !can || !on
  $('opt-silent').checked = silent
  $('soundWhy').textContent = 'Wind, water and the sail while you sail, and short signals in the games. ' + (silent
    ? 'You hear it in Silent Mode too. Your own music stops when it plays, and you start that again yourself.'
    : `${can ? 'In' : 'On an iPhone in'} Silent Mode you hear nothing. Your own music plays on.`)
}
function turnSilent(to) { options.silent = to; store.set('options', options); showSound(); sound.turnLoud(to) }
$('opt-silent').onchange = () => turnSilent($('opt-silent').checked)
function turnSound(on) { options.sound = on; store.set('options', options); showSound(); sound.turn(on) }
$('opt-sound').onchange = () => turnSound($('opt-sound').checked)
showSound()
$('opt-wheel').checked = options.wheel; $('opt-two').checked = options.two; $('opt-risk').checked = options.risk !== false; $('opt-brack').checked = options.brack !== false; $('opt-day').checked = options.daylight; $('opt-gentle').checked = options.gentle
for (const id of ['wheel', 'two', 'risk', 'brack', 'day', 'gentle']) $('opt-' + id).onchange = applyOptions
$('setGo').onclick = $('tune').onclick = () => { app?.remind?.show?.(); showRuns(); $('controlsToo').hidden = state !== 'menu'; $('settings').showModal() }
$('settingsClose').onclick = () => $('settings').close()
const keys = new Set()
let steerTo = 0, held = false
// One rope for your thumb. With two sheets you pick which sail it moves.
let allTwo = false
function nameSheet() { $('sheetName').textContent = hand === 'jib' ? 'Jib sheet' : course.rests?.includes('sheet') ? 'The crew has this' : 'Mainsheet' }
const setSheet = (v) => { input[hand === 'jib' ? 'jib' : 'sheet'] = S.clamp(v, 0, 1) }
const rope = () => hand === 'jib' ? input.jib : input.sheet
function hold(sail) {
  hand = sail; sheetWas = rope(); hauled = 0
  const jib = sail === 'jib'; if (jib) handled('jib')
  $('which').setAttribute('aria-pressed', String(jib)); $('which').setAttribute('aria-label', jib ? 'You trim the jib. Switch to the mainsail' : 'You trim the mainsail. Switch to the jib')
  label(); nameSheet(); $('sheet').setAttribute('aria-label', jib ? 'Jib sheet' : 'Mainsheet')
}
const swap = () => { if (state === 'race' && shows('both')) { hold(hand === 'jib' ? 'main' : 'jib'); sound.play('click') } }
press('which', swap)
function drag(node, move, end) {
  let active = null
  node.addEventListener('pointerdown', (e) => {
    if (active !== null) return
    active = e.pointerId
    try { node.setPointerCapture(active) } catch { /* moved away already */ }
    e.preventDefault(); node.focus({ preventScroll: true }); move(e, true)
  })
  node.addEventListener('pointermove', (e) => { if (e.pointerId === active) move(e, false) })
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    node.addEventListener(type, (e) => { if (e.pointerId === active) { active = null; end?.() } })
}
// A word takes a tap, and anything else you touch goes on with the sail, so nobody gets stuck on a word.
let wordAt = null
stage.addEventListener('pointerdown', (e) => {
  const w = e.target.closest?.('.word'); wordAt = w && e.button <= 0 ? { w, x: e.clientX, y: e.clientY } : null
  if (w) e.preventDefault(); else if (reading) { lookUp(''); if (e.target.closest?.('#means')) e.stopPropagation() }
}, true)
stage.addEventListener('pointerup', (e) => { const at = wordAt; wordAt = null; if (at && Math.hypot(e.clientX - at.x, e.clientY - at.y) < 14) lookUp(at.w.name) })
stage.addEventListener('click', (e) => { if (!e.detail && e.target.closest?.('.word')) lookUp(e.target.closest('.word').name) })   // from the keyboard
addEventListener('keydown', (e) => {
  if (!reading || e.key === 'Tab' || e.target.closest?.('.word') && ['Enter', ' '].includes(e.key)) return
  lookUp(''); if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation() }
}, true)
drag($('tiller'), (e) => {
  const r = $('tiller').getBoundingClientRect()
  held = true; steerTo = S.clamp((e.clientX - r.left - r.width / 2) / (r.width * 0.36), -1, 1)
}, () => { held = false; steerTo = 0 })
// The sheet moves as far as your thumb does, wherever you grab it. A mouse can click a spot.
let from = null
drag($('sheet'), (e, first) => {
  const r = $('sheet').querySelector('.rope').getBoundingClientRect(), at = 1 - (e.clientY - r.top) / r.height
  if (first) from = e.pointerType === 'mouse' && Math.abs(at - rope()) > 0.22 ? 0 : at - rope()
  setSheet(at - from)
})
// Thumbs drift off the controls, so the water close to them works too: left half steers, right half trims. In 3D the rest of the
// water and the sky are for looking around, also with a second finger while you steer. On the chart all of it steers and trims.
const fingers = new Map(), gaze = createGaze(calm); let glanced = -99
const beside = (id, e, r = 52) => { const b = $(id).getBoundingClientRect(); return b.width > 0 && e.clientX > b.left - r && e.clientX < b.right + r && e.clientY > b.top - r && e.clientY < b.bottom + r }
const inWater = (e) => e.target.tagName === 'CANVAS' || e.target === stage || e.target.id === 'hud'
const canLook = () => state === 'race' && stage.dataset.view === 'water' && !!deck
for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) stage.addEventListener(type, (e) => {
  if (type === 'pointerdown') {
    if (!canLook() || !inWater(e) || e.button > 0 || beside('tiller', e) || (shows('sheet') && beside('sheet', e))) return
    if (gaze.down(e.pointerId, e.clientX, e.clientY)) { stage.dataset.looking = ''; try { stage.setPointerCapture(e.pointerId) } catch { /* gone already */ } }
  } else if (type === 'pointermove') gaze.move(e.pointerId, e.clientX, e.clientY, stage.clientWidth, atHelm)
  else if (gaze.up(e.pointerId)) delete stage.dataset.looking
})
/* What's said once, on the side, waits for a calm moment: never in the first lessons, and not while the coach has something to put right. It takes
   the coach's place, so it goes at once when something comes up. */
const EASY = ['on', 'good', 'groove', 'quiet']
let asideOn = false
const quietNow = () => !walks && state === 'race' && course.group !== 0 && EASY.includes(coached) && boat.t - coachAt > 2 && boat.t > scold + 4 && !$('note').textContent
const aside = (text, seconds) => { note(text, seconds); asideOn = true }
/* Once a frame. A look to the side shortly before a call is what a good helm does, and Brack may say so. */
function turnHead(dt) {
  if (!canLook()) { if (gaze.away) gaze.clear() } else {
    gaze.turn(keys.has('look-left') ? -1 : keys.has('look-right') ? 1 : 0); gaze.step(dt); if (Math.abs(gaze.yaw) > 50) glanced = boat.t
    if (!store.get('lookHint', false) && boat.t > 14 && quietNow()) { store.set('lookHint', true); aside(matchMedia('(pointer: fine)').matches ? 'Drag the water, or hold Q or E, to look around. Let go and you look ahead again.' : 'Drag the water to look around. Let go and you look ahead again.', 9) }
  }
  // The instruments are said once too, some sails later than the look around.
  if (!options.gauges && !course.steps && boat.t > 32 && !store.get('gaugeHint', false) && quietNow()) { store.set('gaugeHint', true); aside('Tap the wind dial to see all the instruments.', 7) }
  if (deck) Object.assign(deck.look ?? {}, { yaw: gaze.yaw, pitch: gaze.pitch })
}
for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) stage.addEventListener(type, (e) => {
  if (type === 'pointerdown') {
    if (state !== 'race' || e.pointerType === 'mouse' || !inWater(e)) return
    if (canLook() && !beside('tiller', e) && !(shows('sheet') && beside('sheet', e))) return
    const steer = !shows('sheet') || e.clientX < stage.clientWidth / 2
    if ([...fingers.values()].some((f) => f.steer === steer)) return
    fingers.set(e.pointerId, { steer, x: e.clientX, y: e.clientY, sheet: rope() })
    if (steer) { held = true; steerTo = 0 }
  }
  const f = fingers.get(e.pointerId)
  if (!f) return
  if (type === 'pointermove') { if (f.steer) steerTo = S.clamp((e.clientX - f.x) / 62, -1, 1); else setSheet(f.sheet + (f.y - e.clientY) / 150) }
  else if (type !== 'pointerdown') { fingers.delete(e.pointerId); if (f.steer) { held = false; steerTo = 0 } }
})
// While sailing or tying, a touch must never select text, open the magnifier, zoom or scroll.
const playing = (e) => (state === 'race' && stage.contains(e.target)) || !!e.target.closest?.('.knot.tie')
for (const type of ['touchstart', 'touchmove', 'touchend', 'selectstart', 'contextmenu', 'dragstart', 'gesturestart', 'dblclick'])
  document.addEventListener(type, (e) => { if (playing(e) && e.cancelable) e.preventDefault() }, { passive: false })
const HEARD = { tack: 'swing', 'called-tack': 'swing', jibe: 'swing', 'crash-jibe': 'slam', mark: 'mark', aground: 'ground', step: 'step', again: 'wrong', scramble: 'slam', overboard: 'splash', rescued: 'done', 'picked-up': 'mark', rail: 'rail', 'round-up': 'letgo', knockdown: 'letgo', bump: 'slam', doubt: 'horn', circle: 'step', knock: 'slam', shove: 'step', lines: 'step', docked: 'mark', missed: 'wrong', furl: 'reef', 'gave-way': 'step', forced: 'wrong', ahead: 'wrong' }
const NOTED = ['scramble', 'overboard', 'rescued', 'picked-up', 'round-up', 'knockdown', 'bump', 'gave-way', 'forced', 'ahead', 'doubt']
const buzz = (ms) => { try { if (small && !calm) navigator.vibrate?.(ms) } catch { /* not here */ } }
// How often each key was used, so that its label can go once you know it.
const known = store.get('keys', {}), counted = new Set(), learned = (name) => { const sail = `${name} ${outings}`; if (counted.has(sail)) return; counted.add(sail); if ((known[name] ?? 0) < 4) { known[name] = (known[name] ?? 0) + 1; store.set('keys', known); label() } }
let shifted = false
createScreens(document.querySelectorAll('dialog[data-frame]'), () => walks)
createEdges([...document.querySelectorAll('.sheet,dialog')])
openRead()
var shortcuts = createKeys({
  state: () => state, held: keys, letters: () => options.letters !== false, list: () => openKeys(), used: (name) => known[name] ?? 0,
  // On the water the tiller and the sheets move for as long as you hold the key. True when the key is taken.
  race(key, e, target) {
    if (key === 'Escape' && !e.repeat && target === $('dial') && options.gauges) { e.preventDefault(); fold(); return true }   // folds them back. Anywhere else it's Pause
    const move = HOLD[key]
    if (move) {
      e.preventDefault(); if (e.repeat && keys.has(move)) return true
      if (move.startsWith('look')) { keys.add(move); if (canLook()) learned('look-round'); return true }
      const jib = move.startsWith('jib'), steer = move === 'left' || move === 'right'
      if (!steer && shows('sheet') && (jib || shows('both'))) { if (!shows('both')) { flash('“Trim both sails” is off. It’s in Settings.'); return true } if (!e.shiftKey) hold(jib ? 'jib' : 'main'); label() }
      keys.add(move); learned(steer ? 'steer' : jib ? 'jib' : 'main'); return true
    }
    if (key === 'Space' && target.closest('button')) return true
    if (key === '?') { setState('paused'); openKeys(); return true }
    if (!PRESS[key]) return false
    e.preventDefault(); if (e.repeat) return true
    const b = $(PRESS[key])   // first what it does, then the counting
    if (key === 'Space') callTack(); else if (key === 'v') turnView(); else if (key === 'c') switchSeat(); else if (b.checkVisibility?.() ?? true) b.click()
    learned(PRESS[key])
    return true
  },
})
// What the labels say depends on the state and on which sheets are yours. A page that's still starting has none.
function label() { shortcuts?.mark(shows('both'), hand === 'jib') }
addEventListener('blur', () => { shifted = false })
for (const type of ['keydown', 'keyup']) addEventListener(type, (e) => { shifted = e.shiftKey })
addEventListener('keyup', (e) => { const k = HOLD[plain(e)]; if (k) keys.delete(k) })
// After a click with the mouse the button lets go again, so that Space goes on calling the tack.
$('hud').addEventListener('click', (e) => { if (e.detail > 0) e.target.closest('button')?.blur() })
function openKeys() {
  $('keysList').replaceChildren(...LIST.flatMap(([title, rows]) => [el('h3', { textContent: title }), el('dl', {}, ...rows.map(([name, ...all]) => el('div', {}, el('dt', { textContent: name }), el('dd', {}, ...all.flatMap((k) => k === 'with either' ? [` ${k}`] : [el('kbd', { textContent: k })])))))]))
  $('opt-letters').checked = options.letters !== false
  $('keys').showModal()
}
$('allKeys').onclick = openKeys
$('keysClose').onclick = () => $('keys').close()
$('opt-letters').onchange = () => { options.letters = $('opt-letters').checked; store.set('options', options); label() }
// On a preview you can sail the course of any day: ?day=2027-01-12. The app itself has no such file, so it stays on today.
{ const day = new URLSearchParams(location.search).get('day'); if (day) import('/bench-day.js').then((m) => { pretend = m.day(day); if (pretend && state === 'menu') { refreshDay(pretend); demo(); renderMenu() } }, () => {}) }
// On a preview a robot can take the helm, so two of them can race each other there (bench/two.html). The app itself has no such file.
let robot = null
if (asks?.includes('robot')) import('/bench-robot.js').then((m) => { robot = m.robot(S, () => ({ boat, live, state, room })) }, () => {})
let stick = 0
function readInput(dt) {
  if (robot) return void Object.assign(input, robot(boat, stageCourse, dt))
  const k = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0)
  let want = held ? steerTo : k
  if (stageCourse.tour) {   // the crew sails her back and forth, and your hand on the tiller comes first
    if (want) { if (Math.abs(stick) > 0.3) handled('tiller') } else { const to = wander(boat.x, back), crew = roams(boat, { marks: [to] }, dt).tiller; back = to.back; want = options.wheel ? -crew : crew }
    if (shows('sheet') && Math.abs(input.sheet - sheetAt) > 0.12) handled('sheet')
  }
  stick += S.clamp(want - stick, -4.5 * dt, 4.5 * dt)
  input.tiller = options.wheel ? -stick : stick
  if (!shows('sheet')) { // the crew has the sheet
    const goal = stage.dataset.lit === 'reef' && !boat.reef ? 1 : S.sheetFor(boat.freeing ? 80 : boat.ideal)   // a reef goes in with no wind in the sail
    return setSheet(input.sheet + S.clamp(goal - input.sheet, -0.6 * dt, 0.6 * dt))
  }
  // Each sail by its own keys, whichever one the rope on the screen is showing.
  const main = keys.has('out') - keys.has('in'), jib = keys.has('jib-out') - keys.has('jib-in'), both = shows('both') && shifted ? S.clamp(main + jib, -1, 1) : 0
  const ease = (sail, by) => { if (by) input[sail] = S.clamp(input[sail] + by * 0.55 * dt, 0, 1) }
  ease('sheet', both || main); if (shows('both')) ease('jib', both || jib)
}
// Touch the page only when something moved. In words for whoever listens to the screen, in steps of five.
const spoken = {}
function showInput() {
  const turn = Math.round(stick * 100), out = Math.round(rope() * 200) / 2, rest = input.jib == null ? null : Math.round((hand === 'jib' ? input.sheet : input.jib) * 200) / 2
  if (turn !== spoken.turn) { $('tiller').style.setProperty('--turn', turn * 0.34 + 'deg'); spoken.turn = turn }
  if (out !== spoken.out) { $('grip').style.setProperty('--at', 100 - out + '%'); spoken.out = out }
  if (rest !== null && rest !== spoken.rest) { $('other').style.setProperty('--at', 100 - rest + '%'); spoken.rest = rest }
  const a = Math.round(turn / 5) * 5, b = Math.round(out / 5) * 5
  if (a !== spoken.a) { spoken.a = a; $('tiller').setAttribute('aria-valuenow', a); $('tiller').setAttribute('aria-valuetext', a ? `${Math.abs(a)}% to the ${a > 0 ? 'right' : 'left'}` : 'In the middle') }
  if (b !== spoken.b) { spoken.b = b; $('sheet').setAttribute('aria-valuenow', b); $('sheet').setAttribute('aria-valuetext', b === 0 ? 'All the way in' : b === 100 ? 'All the way out' : `${b}% out`) }
}

/* The two views */
let noteTimer
function note(text, seconds = 5) { asideOn = false; $('note').textContent = text; clearTimeout(noteTimer); if (seconds) noteTimer = setTimeout(() => { $('note').textContent = '' }, seconds * 1000) }
// On a phone one button goes round the views: chart, from behind, cockpit. It names the next one.
const tight = matchMedia('(max-width: 719px), (max-height: 560px) and (min-aspect-ratio: 1/1)')
const reason = (e) => String(e?.message || e).slice(0, 140).replace(/\.?$/, '.')
// The person's own pick is remembered. A failure is only counted, so one bad load never hides the 3D view for good.
function setView() {
  const water = stage.dataset.view === 'water'
  if (deckLoading && !water) { $('view').textContent = 'Loading'; $('view').disabled = true; return }
  $('view').disabled = false
  const next = !water ? ['3D', 'the 3D view'] : tight.matches && !atHelm ? ['Cockpit', 'the cockpit'] : ['Chart', 'the chart']
  $('view').textContent = tight.matches || next[0] === 'Cockpit' ? next[0] : next[0] + ' view'
  $('view').setAttribute('aria-label', 'Switch to ' + next[1])
}
tight.addEventListener?.('change', () => setView())
function showChart() { stage.dataset.view = 'chart'; look(); setView() }
// taken: the phone took the drawing memory back. That mostly happens while you're in another app, and says nothing about the phone.
let returned = -9e9, comeback = 0
function dropDeck(why, taken = false) {
  const blood = !!deck?.blood, wasOn = stage.dataset.view === 'water'; taken &&= blood ? performance.now() - returned < 5000 && seas.away() : ++comeback < 4
  try { deck?.dispose() } catch { /* already gone */ }
  deck = null; showChart(); freshSea()
  // The new view stopped: the other one is made ready while you sail on by the chart, and opens by itself.
  if (taken) { if (state !== 'menu') note('The phone took the 3D view back, so it’s starting again. Sail on by the chart.', 15); const back = () => { document.hidden ? setTimeout(back, 500) : loadWater(wasOn) }; return void setTimeout(back, 500) }
  if (blood) { seas.drop(why); if (state !== 'menu') note('The 3D view stopped, so another one is on its way. Sail on by the chart.', 15); return loadWater(wasOn) }
  if (state !== 'menu') note(why, 15)
  water3d = no3d = why; cast(true); hailWhy()
}
/* Ashore a still picture of the 3D view stands in until the water moves. Where it never will, the opening says so. */
let no3d = ''
function hailWhy() {
  const tired = !deck && !deckLoading && !wants3d()
  $('hailWhy').textContent = deck || deckLoading ? '' : tired ? 'The 3D view didn’t start the last few times, so you sail on the chart.' : !no3d ? '' : /can’t draw/.test(no3d) ? 'This phone or browser can’t draw the 3D water, so you sail on the chart.' : 'The 3D view stopped, so you sail on the chart for now.'
  $('hail3d').hidden = !tired
}
$('hail3d').onclick = () => { store.set('tries3d', 0); loadWater() }
// A canvas keeps its first context for good, so give a later try a new one.
function freshSea() { const fresh = $('sea').cloneNode(); $('sea').replaceWith(fresh) }
/* The 3D water is made ready behind the start screen, so a lesson opens in it at once. */
let water3d = '', scene = null
const seas = createSeas(store, { asked: new URLSearchParams(location.search).get('view'), able: asks?.includes('water') ? false : undefined })   // where a stand-in draws, no graphics chip is asked for
/* What runs: which view draws, how well, and why it isn't the other one. In Settings always, and over the water when it's turned on
   there or with ?debug on the address. */
let safe = false, other = false, drawnNow = 0, rate = 0, work = 0
const debug = new URLSearchParams(location.search).has('debug')
const running = () => ({ now: deck ? deck.blood ? 'blood' : 'webgl' : '', loading: deckLoading, chart: stage.dataset.view !== 'water' && state !== 'menu', able: seas.able, pick: seas.pick, why: seas.why(), safe, chip: seas.chip, rate, work,
  until: seas.until() && dayWords(new Date(seas.until())), gone: water3d, stats: deck?.stats() ?? null, screen: `${innerWidth} × ${innerHeight}, ${Math.round(devicePixelRatio * 100) / 100} dots a point`, made: $('version')?.dataset.made ?? '', browser: navigator.userAgent })
/* For the copy only: the last errors, how long the pictures took, and what was on the screen while you last sailed. */
const errors = [], times = []
let seenLast = null, timed = false
for (const [on, of] of [['error', (e) => e.error ?? e.message], ['unhandledrejection', (e) => e.reason]]) addEventListener(on, (e) => { const said = of(e); if (said) { errors.push(Runs.plain(said)); errors.splice(0, errors.length - 5) } })
const onScreen = () => Runs.scene({ mode: modeNow(), course, boat, input, view: stage.dataset.view !== 'water' ? 'chart' : `3D ${atHelm ? 'from the cockpit' : 'from behind'}${red ? ', blood mode' : ''}` })
function chipAllows() {
  const m = seas.limits; if (deck?.blood && m) return `textures of ${m.maxTextureDimension2D}, buffers of ${Math.round(m.maxBufferSize / 1048576)} MB`
  const gl = deck && !deck.blood && $('sea').getContext('webgl2'); if (!gl) return ''
  const named = gl.getExtension('WEBGL_debug_renderer_info')
  return `textures of ${gl.getParameter(gl.MAX_TEXTURE_SIZE)}, on ${gl.getParameter(named ? named.UNMASKED_RENDERER_WEBGL : gl.RENDERER)}`
}
/** Copies it as text, for pasting wherever you want. Nothing is sent from here. */
async function copyRuns(button) {
  const sailing = ['race', 'paused', 'done'].includes(state), was = button.dataset.says ??= button.textContent
  const text = Runs.details({ ...running(), pace: Runs.pace(times), limits: chipAllows(), sailing, scene: sailing ? onScreen() : seenLast, errors,
    opened: [matchMedia('(display-mode: standalone)').matches ? 'from the Home Screen' : 'in a browser', calm ? 'with less motion' : ''].filter(Boolean).join(', ') })
  let say = 'Copied'; try { await navigator.clipboard.writeText(text) } catch { say = 'Couldn’t copy it' }
  button.textContent = say; clearTimeout(button.back); button.back = setTimeout(() => { button.textContent = was }, 2500)
}
const dayWords = (d) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
function showRuns() {
  const on = options.runs || debug, s = running(), no = Runs.whyNot(s)
  $('runs').hidden = !on; if (on) $('runs').textContent = Runs.lines(s).join('\n')
  $('runsNow').textContent = `Now: ${Runs.headline(s)}.${no ? ` Not Blood: ${no}.` : ''}${s.until ? ` It gets another try on ${s.until}.` : ''}`
  $('bloodAgain').hidden = !(seas.able && s.now !== 'blood' && !s.loading && seas.pick !== 'webgl' && (s.why || safe))
}
setInterval(() => { rate = drawnNow; drawnNow = 0; if (state === 'race') seenLast = onScreen(); if (!document.hidden && ((options.runs || debug) && state === 'race' || $('settings').open)) showRuns() }, 1000)
/** Draws with the one you picked, right away, also in the middle of a sail. */
function otherSea() {
  store.set('tries3d', 0); if (deckLoading) { other = true; return }
  const on = stage.dataset.view === 'water'; try { deck?.dispose() } catch { /* already gone */ }
  deck = null; showChart(); freshSea(); loadWater(on); showRuns()
}
$('seaPick').value = ['blood', 'webgl'].includes(seas.pick) ? seas.pick : ''
$('seaPick').onchange = () => { seas.choose($('seaPick').value); otherSea() }
$('bloodAgain').onclick = () => { seas.again(); otherSea() }
$('opt-runs').checked = !!options.runs; $('opt-runs').onchange = () => { options.runs = $('opt-runs').checked; store.set('options', options); showRuns() }
for (const id of ['runsCopy', 'tell']) $(id).onclick = (e) => copyRuns(e.currentTarget)
const wants3d = () => store.get('tries3d', 0) < 3
/* Everything opens in 3D. The chart is for whoever presses it: 'visit' until the app is opened again, 'sail' for this sail only. */
let flat = ''
/* A start that never got to draw is counted, since a page the phone threw away can't say so itself. Leaving while it loads isn't one. */
let trying = 0
const tried = (n) => { trying = n; store.set('tries3d', n) }
for (const [on, what] of [[document, 'visibilitychange'], [window, 'pagehide']]) on.addEventListener(what, (e) => { if (trying) store.set('tries3d', trying - +(document.hidden || e.type === 'pagehide')) })
function showWater() {
  if (deck) { stage.dataset.view = 'water'; deck.settle(); setView(); return }
  loadWater()
}
/** The new view gets a while to start. One that hangs is put away when it does come, and the other one takes its place. */
async function soon(start, most = 20000) {
  let late = false; const it = start(), over = new Promise((_, no) => { let left = most; const t = setInterval(() => { if (!document.hidden && (left -= 500) <= 0) { late = true; no(Error(Runs.LATE)) } }, 500); it.then(() => clearInterval(t), () => clearInterval(t)) })
  it.then((made) => { if (late) made.dispose() }, () => {})
  return Promise.race([it, over])
}
async function loadWater(back = false) {
  if (deck || deckLoading) return
  deckLoading = true; water3d = ''; setView()
  const before = store.get('tries3d', 0), odd = safe = before >= 2   // twice it never got to draw: then not the new view
  tried(before + 1); smooth = 0; no3d = ''; hailWhy()   // back to nought once it has drawn for a moment
  try {
    const { createDeck } = asks?.includes('water') ? await import('/bench-deck.js') : await import('./deck.js')
    await new Promise((r) => setTimeout(r, 30))
    const make = async (blood) => {
      const mine = blood ? 'sharpBlood' : 'sharp', sea = $('sea'), made = await createDeck(sea, { small, blood, kept: store.get(mine, null), keep: (s) => store.set(mine, s) })
      try {
        sea.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (deck && sea === $('sea')) dropDeck('The 3D view stopped, so you’re back on the chart.', true) })
        while (!scene || document.hidden) await new Promise((r) => setTimeout(r, 200))
        await made.tune(() => scene, [innerWidth, innerHeight])
      } catch (e) { made.dispose(); throw e }
      return made
    }
    let made = null
    if (odd && seas.blood()) seas.drop(Runs.CLOSED)
    if (seas.blood() && !odd) try { made = await soon(async () => make(await seas.open())); seas.fine() } catch (e) { console.warn(e); seas.drop(reason(e), !/load|fetch|import/i.test(e?.message)); freshSea() }
    deck = made ?? await make(null); deck.gentle = options.gentle; deckLoading = false; look(); tally('view', deck.blood ? 'blood' : 'webgl')
    if (back) note('')
    if (back || !flat || state === 'menu') showWater()   // late, and you sail already: still the 3D view, unless you picked the chart
    showSeat(); cast(true); hailWhy()
  } catch (e) {
    console.error(e); deckLoading = false; trying = 0; store.set('tries3d', before)   // it said so itself, so the next visit may try again
    tally('view', 'chart'); dropDeck(/WebGL 2/.test(e?.message) ? 'This browser can’t draw the 3D water, so you’re on the chart.' : `The 3D view didn’t start: ${reason(e)} You’re on the chart.`)
  }
  setView(); showRuns()
  if (other) { other = false; otherSea() }
}
/* Cast off, or say on the button itself that the water isn't ready yet. */
let casting = 0
function cast(now = false) {
  if (now && !casting) return
  clearTimeout(casting); casting = 0
  const wait = !now && deckLoading && !flat
  if (wait) casting = setTimeout(() => cast(true), 12000)
  for (const id of ['start', 'again', 'castOff', 'begin']) {
    $(id).disabled = wait
    if (wait) $(id).dataset.word = $(id).textContent, $(id).textContent = 'Getting the water ready…'
    else if ($(id).dataset.word) { $(id).textContent = $(id).dataset.word; delete $(id).dataset.word }
  }
  $('onChart').hidden = !wait
  if (!wait) { start(); if (water3d && state === 'race') { note(water3d, 8); water3d = '' } }
}
$('onChart').onclick = () => { flat ||= 'sail'; cast(true) }
function calmCast() { if (casting) { clearTimeout(casting); casting = 0; for (const id of ['start', 'castOff', 'begin']) { delete $(id).dataset.word; $(id).disabled = false } $('begin').textContent = 'Start sailing'; $('castOff').textContent = 'Cast off'; $('onChart').hidden = true } }
/* The small map: a wide view, or close up. */
let atHelm = store.get('helm', false) === true   // looking from the helm in 3D, or from behind the boat
let miniMode = store.get('mini', 'bay') === 'near' ? 'near' : 'bay'
function showMini() {
  $('miniWord').textContent = miniMode === 'bay' ? 'Wide view' : 'Close up'
  $('mini').setAttribute('aria-label', miniMode === 'bay' ? 'Small map of the water around, with your boat. Switch to close up.' : 'Small map close to your boat. Switch to the wide view.')
}
function turnMap() { if (state !== 'race') return; miniMode = miniMode === 'bay' ? 'near' : 'bay'; store.set('mini', miniMode); showMini() }
press('mini', turnMap)
/* Poke the clock as often and as fast as it takes the pelican, and the sea under the boat turns red in the middle of the sail, or blue
   again. The clock is there in every sail and both views, away from the tiller and the sheet, and a tap on it does nothing else. */
let jabs = 0, jabbed = -9e9, jabOver = 0, dripAt = Pel.DRIP.first, dripOver = 0
function calmDown() { clearTimeout(jabOver); delete $('clock').dataset.jabs }
/* A tap on the clock answers: it wobbles, a little more each time, and reddens. With less motion it only reddens. */
function wobble() {
  const far = 3 + jabs * 3; $('clock').style.setProperty('--jabs', Math.min(jabs, 4)); $('clock').dataset.jabs = ''; clearTimeout(jabOver); jabOver = setTimeout(calmDown, Pel.HASTE)
  if (!calm) $('clock').animate([0, -1, 0.8, -0.5, 0.25, 0].map((k) => ({ transform: `rotate(${k * far}deg) scale(${1 + Math.abs(k) * 0.03 * jabs})` })), { duration: 340, easing: 'ease-out' })
}
function drip() { clearTimeout(dripOver); $('facts').dataset.drip = ''; dripOver = setTimeout(() => { delete $('facts').dataset.drip }, Pel.DRIP.lasts * 1000) }
/** Once a frame. The drop waits a while for a quiet moment. Then it comes anyway, or somebody who's still learning to trim would never see it,
   but never over a word on the side, a mistake or somebody in the water. */
function maybeDrip() {
  if (boat.t < 1) dripAt = Pel.DRIP.first
  if (boat.t < dripAt || boat.t < gapTill || walks || $('note').textContent || boat.owes || boat.risk?.rescue || boat.t < scold + 4) return
  if (boat.t < dripAt + Pel.DRIP.waits && !quietNow() || !Pel.drips(tempt())) return
  dripAt = boat.t + Pel.DRIP.again; drip()
}
$('facts').addEventListener('pointerdown', (e) => {
  if (state !== 'race') return
  const now = e.timeStamp;   // when the finger came down, also where the pictures come slowly
  jabs = now - jabbed > Pel.HASTE ? 1 : jabs + 1; jabbed = now; wobble()
  if (jabs === 2) document.fonts?.load?.('80px Oranienbaum')
  if (jabs < Pel.PATIENCE) return
  jabs = 0; calmDown(); const line = turnSea(); buzz(30); if (options.brack !== false) note(line.text, 6)
})
showMini()
/* All the instruments, in a panel that opens from the wind dial where it stands. It stays as you left it, and the first lessons do without. */
const gauges = createGauges($('rose'), $('readings'))
let folding = []
function showGauges() {
  const first = 'first' in stage.dataset, on = !!options.gauges && !first
  for (const a of folding) a.cancel(); folding = []; delete $('gauges').dataset.closing
  $('gauges').hidden = !on; $('dial').setAttribute('aria-expanded', String(on)); $('dial').disabled = first; free = null
}
/* The dial is the button. The panel comes out from under it, to the left and down, and goes back the same way. A press on the way turns it round. */
function fold() {
  if ('first' in stage.dataset) return
  const box = $('gauges'), on = options.gauges = !options.gauges, moving = folding.length, d = $('dial').offsetWidth
  if (!course.tour) store.set('options', options); if (on) { store.set('gaugeHint', true); handled('dial') }
  $('dial').setAttribute('aria-expanded', String(on)); box.hidden = !on; box.toggleAttribute('data-closing', !on && !calm)
  if (on) gauges(boat, stageCourse, { dt: 1, pal: glass, metric: metric() })
  measure(); if (calm) return
  if (moving) { for (const a of folding) a.reverse(); return }
  const way = { duration: on ? 300 : 220, easing: on ? 'cubic-bezier(.2,.8,.2,1)' : 'cubic-bezier(.4,0,.6,1)', direction: on ? 'normal' : 'reverse' }
  folding = [box.animate({ clipPath: [`inset(0 0 calc(100% - ${d}px) calc(100% - ${d}px) round ${d / 2}px)`, 'inset(0 round 14px)'] }, way), $('readings').animate({ opacity: [0, 0, 1] }, way)]
  Promise.all(folding.map((a) => a.finished)).then(() => { folding = []; delete box.dataset.closing }, () => { /* cancelled, and showGauges has put it right */ })
}
press('dial', fold)
function switchView() {
  if (deckLoading) { flat = ''; return flash('The 3D view is still loading') }
  resetPace()
  if (stage.dataset.view === 'water') { showChart(); flat = 'visit' } else { flat = ''; store.set('tries3d', 0); note(''); showWater() }
}
const turnView = () => {
  if (!tight.matches) return switchView()
  if (stage.dataset.view === 'water' && !atHelm) return switchSeat()
  atHelm = false; store.set('helm', false); showSeat(); switchView()
}
press('view', turnView)
/* In 3D you look from behind the boat, or from the helm. */
function showSeat() { if (deck) { deck.helm = atHelm; deck.settle() } setView(); $('look').textContent = atHelm ? 'From behind' : 'Cockpit'; $('look').setAttribute('aria-label', atHelm ? 'Look from behind the boat' : 'Look from the cockpit') }
function switchSeat() {
  if (stage.dataset.view !== 'water') { atHelm = true; switchView() } else atHelm = !atHelm
  store.set('helm', atHelm); showSeat()
}
press('look', switchSeat)
showSeat()

/* The live race: two people from one crew, today's course, one start. The first screen is the start, so whoever has it open is there.
   Each phone sails its own boat by the race's clock, and what the other one says only moves the boat you see (live.js, app/wire.js). */
let wire = null, room = null, live = null, lined = false, rejoins = false, elsewhere = false, wanted = false, owed = null, crowd = null   // crowd: the walk's own room
const myId = () => crowd ? crowd.me : app?.me, called = (id) => room?.names?.[id] ?? nameOf(id)
const myRace = () => room?.race?.who.includes(myId()) ? room.race : null
const alive = (r) => !!r && !(myId() in r.end) && !r.out.includes(myId()) && now3() < r.start + 25 * 6e4, now3 = () => wire?.clock() ?? Date.now()
/** The line is open while you're at the start or in a race, and at no other time. */
function tend() {
  const want = !walks && canRace() && !!app.me && (!!live || (modeNow() === 'race' && state === 'menu' && !document.hidden))
  if (want === wanted) return
  wanted = want; elsewhere = false; if (!want) willing = false
  if (!want) { wire?.close(); wire = room = null; lined = false; return }
  const kept = store.get('race', null)
  app.race(ON, kept?.off).then((w) => { if (wanted) { wire?.close(); wire = w } else w.close() }, () => { wanted = false })
}
const ON = {
  line(on) { lined = on; if (on && live) sayWhere(true); rejoins = on; if (state === 'menu') renderStart() },
  elsewhere() { elsewhere = true; lined = false; if (state === 'menu') renderStart() },
  at(m) { if (live && m.id === live.id && m.who === live.other) live.rival.hear(m.p) },
  touch(m) { if (live && m.id === live.id && !live.done) touchLive(m) },
  room(m) { heardRoom(m) },
}
function heardRoom(m) {
  room = m; const r = room.race
  if (owed) { if (r?.id !== owed.id || (owed.ms ? myId() in r.end : r.out.includes(myId()))) owed = null; else pay() }
  if (live && r?.id === live.id) { live.end = r.end; live.out = r.out } else if (live) live.gone = true
  if (live?.done) return renderLive()
  // A line that came back: only the room knows if you're still to say that you're ready, or if your race began meanwhile.
  if (rejoins && !owed) { rejoins = false; if (L.again(r, myId(), now3(), willing, room.here)) ready(true); else if (alive(myRace())) willing = false }
  if (state !== 'menu' || modeNow() !== 'race') return
  const mine = myRace(); if (!live && !owed && alive(mine) && mine.start - now3() > -4000) return sailLive(mine)
  renderStart()
}
/** What the room has to know from you: your time, or that you left. It's said until the room has it, by the line or without one. */
let paying = 0
function pay() {
  clearTimeout(paying); if (!owed) return
  if (!wire?.tell(owed.ms ? { t: 'end', ...owed } : { t: 'quit', ...owed }) && owed.ms) wire?.post(owed).then(heardRoom, () => {})
  paying = setTimeout(pay, 5000)
}
function sailLive(r) {
  const kept = store.get('race', null), other = r.who.find((w) => w !== myId()), i = r.who.indexOf(myId())
  live = { id: r.id, start: r.start, date: r.date, risk: r.risk, other, name: called(other), side: i ? 1 : -1, end: r.end, out: r.out, at: 0, t: -1, times: [], line: '', kept: kept?.id === r.id ? kept : null, sent: 0, saved: 0, lined: -9 }
  willing = false; calmCast(); start()
}
function putLive() {
  live.rival = L.createRival(live.from); live.boat = { kind: 'sloop', live: true, name: live.name, ...live.rival.at(-1, 0) }
  if (live.kept) { const { boat: b, at, times, record: rec } = live.kept; Object.assign(boat, b); live.at = at; live.times = times; record = rec }
  boat.others = [...boat.others.filter((o) => !o.live), live.boat]; live.line = `${live.name} starts beside you`
}
const keepLive = () => { if (live && !live.done && boat) store.set('race', { id: live.id, at: live.at, times: live.times, record, off: wire?.off ?? 0, boat: { ...boat, events: [], others: boat.others.filter((o) => !o.live) } }) }
addEventListener('pagehide', keepLive)
/** Tells the other phone where you are, a few times a second, and at once when that matters. */
function sayWhere(now = false) {
  const at = performance.now(); if (!live || live.done || (!now && at - live.sent < 250)) return
  live.sent = at; wire?.tell({ t: 'at', id: live.id, p: L.pack(boat, live.t, state !== 'race' || document.hidden, live.times) })
}
/** The race's clock, and how long to sail for this picture. It runs on while you're away, and your boat waits where she was. */
function liveTime(dt) {
  live.t = (now3() - live.start) / 1000; sayWhere()
  if (live.t < 0) {
    const n = Math.ceil(-live.t); clock += dt; readInput(dt)
    if (n !== live.said && n <= 10) { live.said = n; flash(String(n)); $('flash').classList.add('count'); if (n <= 5) sound.play('count') }
    return 0
  }
  if (live.said !== 0) { live.said = 0; if (live.t < 2) { flash('Go!'); sound.play('mark') } }
  const gone = live.t - live.at
  if (gone > 1.5) { boat.t += gone; live.at = live.t; Object.assign(boat, { v: 0, turn: 0, lastTurn: boat.t }); if (gone > 3) { boat.note = `The clock ran on for ${clockText(gone)} while you were away.`; scold = boat.t + 6; coached = '' } return 0 }
  const go = Math.max(0, Math.floor(gone / L.STEP)) * L.STEP; live.at += go
  if (live.t - live.saved > 2) { live.saved = live.t; keepLive() }
  return go
}
function atLiveMark(last) {
  live.times.push(boat.t); sayWhere(true); const i = live.times.length - 1
  if (!last) { live.round = { i, by: live.t + 1.5 }; sayRound() }
}
/** No word from the other boat right now, or no signal here. */
const noNews = () => !walks && (!lined || !!live.boat.faint)
/** Who was first at a mark is said once their news is in, so that two close boats don't both hear that they were. */
function sayRound() {
  const r = live.round; if (!r || (live.rival.times[r.i] === undefined && lined && live.t < r.by)) return
  live.round = null; if (live.rival.times[r.i] === undefined && noNews()) return   // then nobody knows
  note(L.atMark(r.i, live.times[r.i], live.rival.times[r.i], live.name), 5)
}
function drawLive(dt) {
  live.t = (now3() - live.start) / 1000; if (state === 'paused') sayWhere(); const r = live.rival.at(live.t, dt); Object.assign(live.boat, r); sayRound()
  if (live.risk && live.t - (live.told ?? -9) > 0.7 && L.touches(boat, r, live.t)) { live.told = live.t; wire?.tell({ t: 'touch', id: live.id, at: Math.round(live.t * 1000), p: L.report(boat) }) }
  if (live.t < 0 || Math.abs(live.t - live.lined) < 0.7) return
  live.lined = live.t; if (live.done) return void (live.end[live.other] === undefined && renderLive())
  live.line = L.line(live.course, boat, { ...live.boat }, { name: live.name, done: live.end[live.other], out: live.out.includes(live.other), online: walks || lined })
}
/** Both phones saw the two boats touch, and the room says who had to keep clear. A word that comes too late costs nothing. */
function touchLive(m) {
  const mine = m.owes === myId(); if (mine && live.t - m.at / 1000 > L.HEARD) return
  if (mine) owe(boat); boat.note = mine ? L.TOUCHED.mine(live.name) : L.TOUCHED.theirs(live.name); scold = boat.t + 6; coached = ''; flash(EVENTS.bump); sound.play('slam'); buzz([40, 60, 40])
}
function finishLive(ms) { live.done = ms; owed = { id: live.id, ms }; store.set('race', null); live.end = { ...live.end, [myId()]: ms }; pay() }
function renderLive() {
  const theirs = live.end[live.other], said = L.result({ mine: live.end[myId()] ?? live.done, theirs, name: live.name, out: live.out.includes(live.other), gone: live.gone, quiet: noNews(), next: live.rival.heard ? live.rival.next : undefined, marks: live.course.marks.length })
  if (theirs !== undefined) { $('result').textContent = said; $('line').textContent = `${L.clockOf(live.done)}, and ${live.name} ${L.clockOf(theirs)}.` }
  $('versus').hidden = theirs !== undefined; $('versus').textContent = said
}
/** Back at the dock. Who leaves before the finish says so, and the other one isn't left waiting. */
function endLive() { if (!live) return; if (!live.done) { owed = { id: live.id }; pay(); store.set('race', null) } live = null }

/* The start: who's there, and the one button. */
const list = (a) => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] ?? ''
function renderStart() {
  const others = canRace() && !crowd ? (app.waiting ?? []).map(nameOf) : [], on = modeNow() === 'race'
  $('calling').hidden = on || !others.length; $('hailCall').hidden = !others.length; $('calling').textContent = $('hailCall').textContent = `${list(others)} ${others.length > 1 ? 'are' : 'is'} at the start of a live race. Join in`
  $('live').hidden = !on; if (!on || state !== 'menu') return
  const me = myId(), here = room?.here ?? [], mates = here.filter((h) => h.who !== me), mine = here.find((h) => h.who === me)?.ready, set = mates.filter((h) => h.ready), r = room?.race, back = !owed && alive(myRace()) ? myRace() : null
  const alone = !!me && Object.keys(room?.names ?? app?.names ?? {}).length < 2, busy = r && !r.who.includes(me) && r.who.every((w) => !(w in r.end) && !r.out.includes(w) && here.some((h) => h.who === w)) ? r.who.map(called) : null
  let say, go = 'I’m ready', too = '', off = false
  if (!me) { say = 'You race someone in your crew, each on your own phone, and you see each other’s boat. You’re not in a crew yet.'; go = 'Start or join a crew' }
  else if (elsewhere) { say = 'You’re at the start on another phone of yours.'; go = 'Race on this phone' }
  else if (alone) { say = 'You race someone in your crew, each on your own phone. It’s only you in the crew so far.'; go = 'Invite someone' }
  else if (!lined && !crowd) { say = navigator.onLine === false ? 'You need a signal to start a live race.' : wire?.tries > 2 ? 'The start can’t be reached right now. Daily sail keeps trying.' : 'Looking who’s here…'; off = true }
  else if (back) { say = `Your race with ${called(back.who.find((w) => w !== me))} is still on, and the clock is at ${clockText((now3() - back.start) / 1000)}. Your boat is where you left her.`; go = 'Sail on'; too = 'Leave that race' }
  else if (busy) { say = `${list(busy)} are racing now. You can start when they’re back.`; go = mine ? 'Wait, I’m not ready' : go }
  else if (!mates.length) { say = mine ? 'You’re ready. It starts when someone else is ready too.' : 'Nobody else is here yet. Someone in your crew joins you by opening Daily sail and tapping “Live race”.'; go = mine ? 'Wait, I’m not ready' : go; too = 'Ask them to come' }
  else if (mine) { say = `Waiting for ${list(mates.map((h) => called(h.who)))}. It counts down from ten when they’re ready.`; go = 'Wait, I’m not ready' }
  else say = set.length ? `${list(set.map((h) => called(h.who)))} ${set.length > 1 ? 'are' : 'is'} ready. Tap “I’m ready”, and it counts down from ten.` : `${list(mates.map((h) => called(h.who)))} ${mates.length > 1 ? 'are' : 'is'} here. Tap “I’m ready” when you are. Then it counts down from ten.`
  $('liveWho').hidden = !me || alone || elsewhere || off || !!back
  $('liveWho').replaceChildren(...[...here].sort((a, b) => (b.who === me) - (a.who === me)).map((h) => el('li', { className: h.ready ? 'on' : '' }, el('b', { textContent: h.who === me ? 'You' : called(h.who) }), h.ready ? ' ready' : ' at the start')))
  if ($('liveSay').textContent !== say) $('liveSay').textContent = say
  $('liveToo').hidden = !too; if ($('liveToo').dataset.is !== too) { $('liveToo').dataset.is = too; $('liveToo').textContent = too; $('liveNote').hidden = true }
  $('needs').hidden = true; if (!casting) { $('start').textContent = go; $('start').disabled = off }
}
/** Says you're ready, or not any more, and again after a lost signal. The room starts the two who are. */
let willing = false
function ready(on) { willing = on; wire?.tell({ t: 'ready', on, date: dayNow(), risk: options.risk !== false }) }
function atStart() {
  if (!app?.me || Object.keys(room?.names ?? app.names).length < 2) return $('crewOpen').click()
  if (elsewhere) { wanted = false; return tend() }
  const back = !owed && alive(myRace()) ? myRace() : null; if (back) return sailLive(back)
  ready(!room?.here.find((h) => h.who === app.me)?.ready)
}
$('liveToo').onclick = () => {
  const r = !owed && alive(myRace()) ? myRace() : null
  if (r) { owed = { id: r.id }; store.set('race', null); pay(); return renderStart() }
  const text = 'I’m at the start of a live race in Daily sail. Open the app, tap “Live race”, and sail against me.', done = () => { $('liveToo').textContent = 'Copied. Paste it in a message'; $('liveNote').hidden = true }
  // Some browsers can do neither. Then the words stand there to be copied by hand, or said out loud.
  const copy = async () => { try { await navigator.clipboard.writeText(text); done() } catch { $('liveNote').textContent = `This browser can’t send or copy it. Tell them yourself: “${text}”`; $('liveNote').hidden = false; $('liveNote').scrollIntoView({ block: 'nearest' }) } }
  if (navigator.share) navigator.share({ text }).catch((e) => { if (e?.name !== 'AbortError') copy() }); else copy()
}
$('calling').onclick = $('hailCall').onclick = () => { show('race'); toSheet(); $('start').focus({ preventScroll: true }) }

/* One loop for everything */
function ghostNow() {
  if (!ghost) return null
  const i = Math.min(boat.t / (ghost.step ?? 0.5), ghost.track.length / 3 - 1.001), n = Math.max(0, Math.floor(i)) * 3, k = i - Math.floor(i), t = ghost.track
  if (t.length < n + 6) return null
  const at = { x: (t[n] + (t[n + 3] - t[n]) * k) / 10, z: (t[n + 1] + (t[n + 4] - t[n + 1]) * k) / 10, h: t[n + 2] + S.norm(t[n + 5] - t[n + 2]) * k, name: ghost.name, dare: !!ghost.dare }
  if (!at.dare) return at
  const by = Dare.beside(at, boat, dareSide); dareSide = by.side; return by
}
function advance(dt) {
  const course = stageCourse, race = live && !helm, most = race ? L.STEP : 1 / 30; if (race) dt = liveTime(dt)
  for (let left = dt; left > 1e-4 && !boat.done; left -= most) {
    const s = Math.min(left, most)
    if (helm) input = helm(boat, course, s); else readInput(s)
    boat.tiller = input.tiller
    if (boat.traffic) T.think(boat, course, s)
    S.step(boat, course, input, s)
    if (input.jib == null) allTwo = false
    clock += s
    if (!helm && record.length / 3 <= boat.t * 2) record.push(Math.round(boat.x * 10), Math.round(boat.z * 10), Math.round(boat.h))
  }
  const p = trail.at(-1)
  if (!p || Math.hypot(p.x - boat.x, p.z - boat.z) > 1.5) trail.push({ x: boat.x, z: boat.z })
  if (trail.length > 260) trail.shift()
  if (!helm && boat.events.some((e) => e === 'hail' || e === 'told')) { sound.play('radio'); buzz(18) }
  for (const e of boat.events.splice(0)) if (!helm && (EVENTS[e] || e === 'finish')) {
    if (live && (e === 'mark' || e === 'finish')) atLiveMark(e === 'finish'); else if (e === 'mark') sayGap()
    if (!EVENTS[e] || course.tour && !['step', 'finish'].includes(e)) continue
    flash(EVENTS[e]); if (HEARD[e]) sound.play(HEARD[e]); buzz(['aground', 'crash-jibe', 'overboard', 'round-up', 'knockdown', 'bump', 'knock'].includes(e) ? [40, 60, 40] : 18); if (!['mark', 'step', 'rail'].includes(e)) resetCall()
    if (NOTED.includes(e) || (e === 'knock' && course.berth)) { scold = boat.t + 6; coached = '' }
    if (e === 'furl') { boat.note = 'The crew rolls up the jib and hangs out the fenders. She goes at a walk now.'; scold = boat.t + 5; coached = '' }
    if (e === 'again') { scold = boat.t + 5; coached = ''; trail = []; renderAct() }
  }
  if (boat.done) { if (helm) demo(); else finish() }
}
// The boat as you'd hear it: the wind over the deck, the water, the sail, and the winch while you haul in.
let sheetWas = 0, hauled = 0, far = null, farTold = '', landAt = 0, land = false
// What you'd hear now and then. The first foghorn or thunder of a sail comes with a line on the screen, so nobody needs to hear it.
const FAR_SAYS = { foghorn: 'A foghorn, far off. You can’t see far today, and neither can they.', thunder: 'Thunder, far off. On a real boat you’d head for the harbor now.' }
function hearFar(dt, air) {
  if ((landAt -= dt) <= 0) { landAt = 2; land = nearLand(course, boat) }
  const from = { near: land, day: (stageCourse.sky?.height ?? 90) > -4, air, blood: red || bled }, name = far.step(dt, from)
  sound.need(needed(from))
  if (name && sound.far(name) && FAR_SAYS[name] && !farTold.includes(name)) { farTold += name; boat.note = FAR_SAYS[name]; scold = boat.t + 6; coached = '' }
}
function hear(dt) {
  if (state !== 'race') { sheetWas = rope(); hauled = 0; return sound.sail(null) }
  if (boat.t < 0.5 || !far) { far = createAround(); farTold = '' }
  const air = weatherFor(stageCourse); hearFar(dt, air)
  sound.sail({ wind: S.apparent(boat.wind.speed, boat.twa, boat.v).speed, speed: boat.v, luff: boat.hove ? 0 : Math.max(boat.luff, boat.two ? boat.jibLuff * 0.8 : 0), sail: 1 - S.REEF * 1.6 * (boat.reefing ?? 0), chop: stageCourse.sea ? stageCourse.sea.H / 0.6 : 0.2, air: red || bled ? null : air, caps: stageCourse.sea?.caps }, dt)
  if (shows('sheet')) {
    hauled += sheetWas - rope()
    if (hauled > 0.045) { hauled = 0; sound.play('click') } else if (hauled < -0.12) { hauled = 0; sound.play('rope') }
  }
  sheetWas = rope()
}
let plotted = 0, shown = 0, smooth = 0, looked = 0, seen = true, drew = 0, since = 0
const look = () => { since = performance.now(); wake() }   // something changed, so draw it, also when nobody touched the phone
const resetPace = () => { drew = 0; deck?.settle() }
// A ring round the button only for people who use a keyboard.
addEventListener('keydown', (e) => { if (['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) document.documentElement.dataset.keys = '' }, true)
addEventListener('pointerdown', () => { delete document.documentElement.dataset.keys }, true)
addEventListener('scroll', () => { document.documentElement.toggleAttribute('data-down', state === 'menu' && upright.matches ? $('menu').getBoundingClientRect().top < 40 : scrollY > 40); if (state === 'menu') { since = performance.now(); rise(); measure() } }, { passive: true })
// No drawing while the game is scrolled out of sight.
if (typeof IntersectionObserver === 'function') new IntersectionObserver((list) => { seen = list.at(-1).isIntersecting; look() }).observe(stage)
// The layout says where the open water is. Nothing here guesses at the size of the instruments.
let left = 0
const sideways = matchMedia('(max-height: 560px) and (min-aspect-ratio: 1/1)')
let corner = null   // under the wind dial, where the chart's north goes
let busy = []   // where the instruments lie, so no tag ends up half behind one
/* THE OPENING. On an upright phone the page starts with a window full of sea, and the sheet slides up over it, by hand or from the
   button. On a wide screen the button puts the card beside the boat. */
const upright = matchMedia('(max-width: 719px) and (max-aspect-ratio: 1/1)')
let risen = 0   // how far the sheet has come up, 0 to 1
function rise() {
  if (!upright.matches) { risen = 0; $('hail').style.opacity = ''; $('hail').style.visibility = ''; return }
  const card = $('menu'), way = card.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(card).scrollMarginTop)
  risen = way > 0 ? Math.min(1, scrollY / way) : 0
  const clear = Math.max(0, Math.min(1, (0.97 - risen) / 0.3)); $('hail').style.opacity = clear; $('hail').style.visibility = clear ? '' : 'hidden'
  stage.toggleAttribute('data-opening', risen < 0.6)
}
function toSheet(slowly = false) {
  if (upright.matches) { $('menu').scrollIntoView({ block: 'start', behavior: slowly && !calm ? 'smooth' : 'instant' }); if (!slowly) rise() }
  else { stage.removeAttribute('data-opening'); if (!slowly) scrollTo({ top: 0, behavior: 'instant' }) }
  free = slowly ? free : null; since = performance.now(); measure()
}
$('begin').onclick = () => { if (isNew() && !dare && !knows) return tryControls(); toSheet(true); ($('ways').open ? document.querySelector('#modes :checked') : $('start'))?.focus({ preventScroll: true }) }
upright.addEventListener?.('change', () => { if (state !== 'menu') return; const on = 'opening' in stage.dataset; if (on) scrollTo({ top: 0, behavior: 'instant' }); else toSheet(); rise(); measure() })
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'   // opening the app again starts at the opening
addEventListener('sheet', () => toSheet())
const measure = () => {
  const o = $('open'), bar = $('bar'), at = stage.getBoundingClientRect()
  busy = state !== 'race' ? [] : ['bar', 'task', 'gauges', 'mini', 'dial', 'tip', 'tiller', 'acts', 'ropes'].map((id) => $(id).getBoundingClientRect()).filter((r) => r.width && r.height).map((r) => [r.left - at.left, r.top - at.top, r.width, r.height])
  if (state !== 'race') {
    if (state === 'menu') {
      // The opening's words and the sheet cover the foot of the water, or its left side on a wide screen.
      const sea = $('sea').getBoundingClientRect(), says = $('hailSays').getBoundingClientRect(), card = $('menu').getBoundingClientRect(), sky = parseFloat(getComputedStyle($('hud')).paddingTop) || 12, side = 'opening' in stage.dataset ? says : card
      if (!upright.matches && stage.clientWidth <= sea.height) { left = 0; return void (water = [sky, sea.height - Math.max(sky + 96, side.top + 4 - sea.top)]) }   // a tablet held upright
      if (!upright.matches) { left = side.right - sea.left; return void (water = [sky, Math.max(20, sea.bottom - stage.getBoundingClientRect().bottom + 20)]) }
      return void (water = [sky, sea.height - Math.max(sky + 96, Math.min(card.top + 4, risen < 0.95 ? says.top : Infinity) - sea.top)])
    }
    // On the way out the sheet covers one side: the bottom, or the left on a wide screen.
    const sheet = [$('paused'), $('done')].find((s) => s.offsetHeight), tools = $('tools').offsetHeight ? 62 : parseFloat(getComputedStyle($('hud')).paddingTop) || 12
    const tall = $('chart').clientHeight, beside = sheet && sheet.offsetWidth < stage.clientWidth * 0.7 && stage.clientWidth > stage.clientHeight
    left = beside ? sheet.offsetLeft + sheet.offsetWidth : 0
    return void (water = [Math.min(tools, tall * 0.4), sheet && !beside ? Math.max(8, Math.min(tall * 0.75, tall - sheet.offsetTop + 4)) : 20])
  }
  left = 0
  // Sideways the water lies between the controls, from the bar down to the buttons.
  // The open instruments hang from the right. Where they reach past the middle, the boat keeps clear below them.
  const box = $('gauges'), over = !box.hidden && box.offsetHeight && box.offsetLeft < stage.clientWidth / 2 + 50 ? box.offsetTop + box.offsetHeight : 0
  const round = $('dial').offsetHeight ? $('dial') : null; corner = round && [round.offsetLeft + round.offsetWidth / 2, Math.max(round.offsetTop + round.offsetHeight, box.hidden ? 0 : box.offsetTop + box.offsetHeight)]
  if (sideways.matches && bar.offsetHeight) water = [over || bar.offsetTop + bar.offsetHeight, $('acts').offsetHeight ? Math.max(14, stage.clientHeight - $('acts').offsetTop) : 14]
  else if (o.offsetHeight) water = [Math.max(o.offsetTop, over), Math.max(0, stage.clientHeight - o.offsetTop - o.offsetHeight)]
}
if (typeof ResizeObserver === 'function') { const watch = new ResizeObserver(() => { look(); measure(); if (state === 'menu' && who && modeNow() === 'real') { renderTide(); renderScene() } }); for (const box of [stage, $('open'), $('bar'), $('acts'), $('task'), $('menu'), $('paused'), $('done')]) watch.observe(box) }
// While nothing moves it looks four times a second whether something does, and not at every beat of the screen. A touch wakes it at once.
let nap = 0
const wake = () => { if (nap) { clearTimeout(nap); nap = 0; requestAnimationFrame(frame) } }
function frame(now) {
  const next = requestAnimationFrame(frame)   // first, so one bad picture never stops the game
  const ms = last ? now - last : 16
  last = now
  // Nothing moves where nobody looks: scrolled away, behind a small game, or ashore once nobody has touched it for a while.
  const race = state === 'race', idle = !race && now - since > 25000 && (state !== 'menu' || calm || boat.luff < 0.1)   // never in the middle of a tack
  if ((!seen && state === 'menu') || (!race && (idle || document.querySelector('dialog[open]')))) { cancelAnimationFrame(next); nap = setTimeout(wake, 250); return }
  const dt = Math.min(0.25, ms / 1000)
  if (state !== 'paused' && state !== 'done' && !(calm && state === 'menu' && shown > 2) && !(reading && !live)) advance(dt)
  if (state === 'done' && boat.done && (boat.lowered ?? 1) < 1) { S.settle(boat, calm ? 9 : dt); clock += dt }   // tied up, the sails come down and she stands up
  turnOn(dt); hear(dt); if (race) { reefWord(dt); maybeDrip() } turnHead(dt); if (live) drawLive(dt)
  shown++
  const tall = stage.clientHeight, wide = stage.clientWidth
  // Ease towards the free water the layout leaves, so a tip that comes or goes doesn't make the chart jump.
  if (!free) measure()
  const [top, bottom] = water
  free = free && dt < 0.2 ? [free[0] + (top - free[0]) * Math.min(1, dt * 5), free[1] + (bottom - free[1]) * Math.min(1, dt * 5)] : [top, bottom]
  scene = { boat, course: stageCourse, weather: weatherFor(stageCourse), still: calm, trail, ghost: state === 'race' ? ghostNow() : null, clock, pal, dt, dial: state === 'race' || wide >= 720,
    insetTop: free[0], insetBottom: free[1], insetLeft: left, busy, corner: state === 'race' ? corner : null }
  stage.toggleAttribute('data-gray', stage.dataset.view === 'water' && !turn && (scene.weather?.veil > 0.5 || scene.weather?.sight < 4000))
  if (stage.dataset.view === 'water' && deck) {
    // Ashore half the frames are enough, and a picture nobody has touched for a while stands still.
    if (deck.due(now, race ? 60 : 30)) try {
      deck.helm = atHelm && (race || state === 'paused')
      deck.turn = turn
      deck.whole = state === 'menu' || state === 'done'   // ashore you see the whole boat, from the side
      const from = performance.now(); deck.draw({ ...scene, dt: Math.min(0.25, drew ? (now - drew) / 1000 : dt) })
      if (race && !timed) { timed = true; times.length = 0 } if (race || !timed) { times.push(ms); if (times.length > 300) times.shift() }   // ashore only until the first sail
      drawnNow++; work += (performance.now() - from - work) * 0.05
      if (race) tagBoats(top, bottom)
      // Never sail on an empty view: look at what was really drawn, now and again.
      if (++looked === 3 || looked === 90 || looked % 1800 === 0) { const why = deck.blank(); if (why) throw Error(why) }
      if (++smooth === 45) tried(0)
      if (race && drew && !deck.pace(now - drew)) dropDeck('The 3D view is running too slowly here, so you’re back on the chart.')
      drew = now
    } catch (e) { console.error(e); dropDeck(`The 3D view stopped: ${reason(e)} You’re back on the chart.`, /^WebGPU stopped|drawing memory back/.test(e?.message)) }
  }
  if (state === 'race') mini.draw({ ...scene, pal: glass }, miniMode)
  plotted += dt
  if (stage.dataset.view === 'chart' && state !== 'menu' && (race || plotted > 0.028)) { chart.draw({ ...scene, dt: plotted, turning: turn > 0 && turn < 1 ? { at: turn, pals } : null }); plotted = 0; drawnNow++ }
  if (state === 'race') { hud(); showInput(); dial({ ...scene, pal: glass }); if (!$('gauges').hidden) gauges(boat, stageCourse, { dt, pal: glass, metric: metric() }); lines.draw(dt) }
}

if (!walks) takeDare()
setCourse(); renderIdeas(); renderPicks(); renderLog(); setState('menu'); demo(); renderMenu(); if (dared() || dareNote) toSheet(); else rise()
if (!walks) connect()
if (!app) window.claude?.use?.('mcp').then((m) => { mcp = m; if (state === 'menu') renderMenu(); windNow() }, () => {})
else {
  windNow()
  // The place you sailed last, from this phone.
  const last = store.get('there', null)
  if (last && app.place && num(last.lat) && num(last.lon)) goThere({ ...last, name: String(last.name).slice(0, 60), f: cleanAway(last.f) }).then((no) => { if (!no && state === 'menu') { setCourse(); demo(); renderMenu(); windNow() } }, () => {})
}
window.claude?.hot?.snapshot?.(() => ({ who, place }))
requestAnimationFrame(frame)
// Each phone measures its own screen once, for every kind of lesson, and saves what it found. Nothing of it shows.
const LOOK = 4
let sized = 0
async function checkLayout() {
  if (state !== 'menu' || document.hidden) return
  const id = `layout-${LOOK}-${innerWidth}x${innerHeight}`
  if (!db || store.get(id, false)) return   // it holds the page for a second or more, so only where the answer can be kept
  try {
    await document.fonts?.ready
    const from = performance.now(), found = layoutCheck()
    await db.doc('checks/' + id).set({ ...found, failures: found.failures.slice(0, 60), count: found.failures.length, dpr: devicePixelRatio, ms: Math.round(performance.now() - from), at: new Date().toISOString() })
    store.set(id, true)
  } catch (e) { console.warn('Layout check', e) }
}
setTimeout(checkLayout, 4000)
addEventListener('resize', () => { if (state === 'done') omen(); clearTimeout(sized); sized = setTimeout(checkLayout, 1200) })
document.addEventListener('visibilitychange', () => { if (!document.hidden && state === 'menu') { const now = dayNow(); if (now !== today) { refreshDay(now); demo(); renderMenu() } else if (modeNow() === 'real') { setCourse(); demo(); renderMenu() } windNow() } })
// After three starts in a row that never drew anything it waits for a press.
if (wants3d()) loadWater(); else { hailWhy(); tally('view', 'chart') }
// ?check on the address: measure this window now, open every view, and write what was found on the page. ?check=open only lets the bench open a game.
if (asks !== null) window.openGame = (...what) => games.open(...what)
if (asks !== null && !/open|water|walk|robot/.test(asks)) setTimeout(async () => {
  const found = layoutCheck(), views = await viewCheck([['lesson book', openBook], ...TIES.map((k) => ['tie ' + k, () => games.open('tie', k)]), ...GAMES.filter((g) => g.key !== 'tie').map((g) => [g.key, () => games.open(g.key)])])
  const report = { ...found, ropes: views.ropes, failures: [...found.failures, ...views.failures], stats: deck?.stats() ?? null }
  document.body.append(el('pre', { id: 'report', textContent: JSON.stringify(report, null, 1), style: 'white-space:pre-wrap;padding:16px' }))
}, 1500)
if (walks) {
  // What the walk in walk.js needs to go everywhere. Texts that depend on the boat are read from the lessons themselves.
  const said = (f) => f ? [...(f.says ?? []), ...String(f).matchAll(/'((?:[^'\\]|\\.){18,})'/g)].map((m) => m[1]) : [], first = today
  const daily = Array.from({ length: 7 }, (_, d) => d), set = (what) => { mode = what; hourAt = 0; call = null; setCourse(); demo(); renderMenu() }
  const go = (key) => { tourOver(); setState('menu'); if (key === 'real') set('real'); else if (key === 'again') { mode = 'real'; setCourse() } else if (key.startsWith('day')) { refreshDay(shift(first, +key.slice(3) || 0)); set('daily') } else { lessonKey = key; set('learn') } }
  let pinned = 0
  window.tour = {
    lessons: LESSONS.map((l) => l.key), knots: TIES, words: [...MEANS.keys()],
    coach(line) { worded('coach', line) }, lookUp(name) { if (reading) lookUp(''); if (name) lookUp(name); return $('means').textContent },
    /** Who's in the crew, by id, and the question that comes once: what to call you. */
    /** A crew of any size, with the longest names there can be. */
    names: ['Bartholomew', 'Wilhelmina', 'Maximilian-Alexa', 'Bo', 'Aleksandra', 'Christopher-Lee', 'Ada', 'Guðmundsdóttir'],
    full(n = 8) { const ids = ['ana', 'bo', 'cy', 'di', 'ed', 'flo', 'gus', 'hal']; this.crew(Object.fromEntries(ids.slice(0, n).map((id, i) => [id, this.names[i]]))); this.who('ana'); this.points(ids.slice(0, Math.max(2, n))) },
    crew(names) { setNames(names); renderPicks(); renderIdeas(); renderLog(); renderMenu() }, named: askName, step: showStep,
    /** Somebody who opens the app for the first time. */
    /** The opening again, as when the app opens. */
    opening() { setState('menu'); stage.setAttribute('data-opening', ''); scrollTo({ top: 0, behavior: 'instant' }); rise(); measure() },
    /** Somebody who sailed the last n days, and not yet today: their opening has Cast off. */
    comeback(n = 4) { newHere = +n ? false : 'test'; for (const id of [...log.keys()]) log.delete(id); for (let i = 1; i <= +n; i++) { const date = new Date(Date.parse(today) - i * 864e5).toISOString().slice(0, 10); log.set(`${date}-lap-${who}`, { date, kind: 'lap', who, ms: 9e4, pennants: 2 }) } this.opening(); renderMenu() },
    /** Somebody who comes back, and last saw this entry of what's new. */
    /** As for somebody who was here before the newest entry. */
    news() { newHere = false; caught = catchUp({ id: 'seen' }, false, [news[0], { ...news[0], id: 'seen' }]); renderMenu() },
    fresh() { newHere = 'test'; setState('menu'); lessonKey = 'steer'; set('learn') },
    who(name) { who = name; setState('menu'); setCourse(); renderMenu() },
    show(what) { setState('menu'); set(what) }, state: setState, now: () => state, keys: openKeys,
    /** The instruments, open or away, with numbers in them. */
    gauges(on) { options.gauges = on === true || on === 'true'; showGauges(); if (options.gauges) gauges(boat, stageCourse, { dt: 1, pal: glass, metric: metric() }) },
    /** Blood mode, at once. */
    blood(on) { red = on; turn = +on; bleed(); omen(on) },
    /** A moment of looking round: how far the view is turned, and whether a finger holds it. */
    glance(dt = 0.1) { turnHead(dt); return { yaw: gaze.yaw, pitch: gaze.pitch, held: stage.dataset.looking === '' } },
    /** A moment of holding whatever keys are down, and where the tiller and the sheets are after it. */
    hold(dt = 0.4) { readInput(dt); return { tiller: stick, main: input.sheet, jib: input.jib, view: stage.dataset.view, helm: !!helm, reef: !!boat.reef, called: $('call').dataset.on ?? '' } },
    pick: go, day: (d) => refreshDay(shift(first, d)),
    old() { this.hours(8); forecast = { ...forecast, at: Date.now() - 5 * 36e5 }; windNote = 'The weather service didn’t answer.'; renderReal() },
    hours(kn) { setState('menu'); mode = 'real'; const now = Date.now(); useForecast({ source: 'NWS', at: now, alerts: kn === 8 ? null : [], hours: Array.from({ length: 12 }, (_, i) => ({ t: Math.floor(now / 36e5) * 36e5 + i * 36e5, kn: kn + i, gust: kn + 5 + i, from: 200 + i * 9, dark: i > 4, words: 'Mostly cloudy', miles: 9 })) }) },
    /** Weather you set yourself, and back to the forecast with null. */
    own(o) { setState('menu'); mode = 'real'; ownDone(o && { at: Date.now(), sky: 'clouds', kn: 12, from: 247.5, wave: null, light: 'now', ...o }) },
    wind(kn) { this.own({ kn: +kn }) },
    get asks() { return [...LESSONS.map((l) => l.key), ...daily.map((d) => 'day' + d), 'real'].map((k) => { go(k); return [k, QUESTIONS[course.key].length] }) },
    /** The start of a live race, as it is when different people are there. */
    race(kind, names) {
      const [a, b, c] = Object.keys(names), at = (who, on) => ({ who, ready: on }), now = Date.now(), going = (who, end = {}) => ({ id: 'x', n: 1, date: today, risk: true, start: now - 95e3, who, end, out: [] })
      live = null; crowd = { me: kind === 'nobody' ? null : a }; setNames(names); elsewhere = kind === 'elsewhere'
      room = { names: kind === 'only you' ? { [a]: names[a] } : names, race: kind === 'busy' ? going([b, c]) : kind === 'back' ? going([a, b]) : null, here: { alone: [at(a)], waiting: [at(a, true)], here: [at(a), at(b), at(c)], set: [at(a), at(b, true)], mine: [at(a, true), at(b)], busy: [at(a), at(b), at(c)] }[kind] ?? [at(a)] }
      mode = 'race'; setState('menu'); setCourse(); demo(); renderMenu()
    },
    /** On the water in a live race, and everything the line there can say. */
    against(name) {
      crowd = { me: 'ana' }; room = { names: { ana: 'Ana', bo: name }, here: [], race: null }; mode = 'race'; setState('menu')
      sailLive({ id: 'x', date: today, risk: true, start: Date.now() - 3000, who: ['ana', 'bo'], end: {}, out: [] }); live.boat.x += 12; hud()   // past the “Go!”, which never meets what comes at a mark
      const o = { x: 0, z: 0, next: 0 }, me = { x: 0, z: 0, next: 0 }, far = { ...o, z: -400 }, on = { name, online: true }
      return [[me, o, on], [me, far, on], [far, o, on], [me, o, { ...on, done: 754321 }], [me, o, { ...on, out: true }], [me, o, { name }], [me, { ...o, waits: true }, on], [me, { ...o, faint: true }, on], [me, { ...o, owes: true }, on]].map((x) => L.line(live.course, ...x)).concat(`${name} starts beside you`)
    },
    word(text) { live.line = text; live.lined = 1e9; renderTask(); note(L.atMark(2, 754, 700, live.name), 0) },
    /** The end of one: waiting, won, and without a result. */
    home(kind, name) { this.against(name); boat.t = 252; boat.tacks = 3; asked = 0; if (kind === 'theirs') live.end = { bo: 249e3 }; if (kind === 'left') live.out = ['bo']; if (kind === 'gone') live.gone = true; finish(); clearTimeout(paying); owed = null },
    noRace() { live = null; room = null; crowd = null; elsewhere = false; mode = 'learn'; setState('menu'); setCourse(); demo(); renderMenu() },
    call(ids) { const real = app.waiting; Object.defineProperty(app, 'waiting', { configurable: true, get: () => ids ?? real }); renderMenu() },
    sail(key) {
      go(key === 'daily' ? 'day0' : key); applyOptions(); setCourse(); stageCourse = course; place0(); if (shows('both')) input.jib = input.sheet; resetCall(); renderAct(); renderTask(); showGauges(); setState('race'); hud()
      const steps = course.steps ?? []
      return { steps: steps.map((s) => s.say), tips: [...new Set([...steps.flatMap((s) => [...said(s.tip), ...said(s.fail)]), ...(key === 'steer' || key === 'daily' ? said(S.coach) : [])])] }
    },
    /** At a later step of a lesson, on this angle to the wind, with the wind from the left. */
    at(step, a) { boat.stage = step; S.putBoat(boat, { h: boat.wind.from + a, v: 4 }); trail = []; hud() },
    /** Each of the things the reef line can say. */
    reefs: ['later', 'sheet', 'go', 'in', 'out', 'undo'],
    reefing(now) { this.sail('reef'); Object.assign(boat, { reef: /in|out|undo/.test(now), fresh: /sheet|go|in/.test(now), drive: /sheet|undo|in/.test(now) ? 0.9 : 0 }); boat.steady = boat.fresh ? 17 : 8; reefIs = S.reefWord(boat).now; renderAct() },
    /** Every note, tip and button that goes with a mistake, one at a time. */
    mistakes() {
      const on = (note, tip, more = {}) => () => { this.sail('real'); boat.risk = S.risks(today); const { someone, warn, owes } = more; if (owes) { boat.owes = { sum: 120, at: 0 }; boat.progress = 0.34 } if (someone) { boat.others = [{ kind: 'person', x: 20, z: 20, h: 0, v: 0 }]; boat.risk.rescue = { t: 0, far: 0 } } boat.risk.warn = !!warn; renderTask(); hud(); $('note').textContent = ''; $('coach').className = ''; $('coach').textContent = note || tip }
      const long = [...Object.values(S.MISHAPS), 'Head up to a close reach and stop beside them. 100 meters.', 'Let the sheet right out. She’ll come back up.']
      return [{ name: 'nobody warned', go: on('', S.coach({ risk: { warn: true } }, course)[1], { warn: true }) }, ...[T.TOUCH.tacked, T.TOUCH.theirs, T.TOUCH.yours('A ferry can’t turn or stop for you. '), L.TOUCHED.mine('Maximilian-Alexa'), L.TOUCHED.theirs('Maximilian-Alexa'), 'Turn away from the wind first, to pick up speed, and keep the tiller there.'].map((text, i) => ({ name: `a circle, ${i + 1}`, go: on(text, '', { owes: true }) })), ...long.map((text, i) => ({ name: `a mistake, ${i + 1}`, go: on(text, '', { someone: i % 2 }) }))]
    },
    /** Places to look at without asking anyone: a tide, no tide, a long name, and what the search says when it fails. */
    async there(name, sea) {
      const now = Date.now(), t0 = Math.floor(now / 36e5) * 36e5, list = (n, f) => Array.from({ length: n }, (_, i) => ({ t: t0 + (i - 4) * 36e5, ...f(i) }))
      const no = await goThere({ name, lat: 43.263, lon: -2.925, country: 'ES', zone: 'Europe/Madrid' }); if (no) throw Error(no)
      setState('menu'); mode = 'real'
      useForecast({ source: 'Open-Meteo', at: now, alerts: null, hours: Array.from({ length: 12 }, (_, i) => ({ t: t0 + i * 36e5, kn: 9 + i % 5, gust: 15, from: 290, miles: 6, words: 'Partly cloudy' })), ...(sea ? { level: list(34, (i) => ({ m: Math.sin(i / 2) * 1.6 })), current: list(34, (i) => ({ kn: Math.abs(Math.sin(i / 2)), to: 120 })) } : {}) })
    },
    /** Another day: that day's wind, with or without a tide, and the sails to sail again. */
    past(day, tide = true) {
      setState('menu'); mode = 'real'; const t0 = Date.parse(day + 'T07:00:00Z'), list = (n, make) => Array.from({ length: n }, (_, i) => ({ t: t0 + (i - 4) * 36e5, ...make(i) }))
      sailDay(day, { source: 'Open-Meteo', at: Date.now(), alerts: null, zone: 'UTC', hours: Array.from({ length: 24 }, (_, i) => ({ t: t0 + i * 36e5, kn: 6 + i % 9, gust: 21, from: 250, miles: null, rain: null, words: 'Partly cloudy', dark: i < 6 || i > 18 })),
        level: tide ? list(44, (i) => ({ m: Math.sin(i / 2) * 1.6 })) : null, current: tide ? list(44, (i) => ({ kn: Math.abs(Math.sin(i / 2)), to: 120 })) : null })
    },
    sails(names) {
      sails4 = names && names.map((name, i) => ({ id: i + 1, seed: '2026-07-14', far: 'medium', ms: 372e3, two: i % 2 === 0, step: 0.5, track: Array.from({ length: 900 }, (_, k) => k), source: 'NWS', level: null, current: null, hour: { t: Date.UTC(2026, 6, 14, 21) + i * 864e5, kn: 12, gust: 17, from: 247.5 }, place: name ? { name, lat: 0, lon: 0, country: 'ES', zone: 'Atlantic/Canary' } : null }))
      return names ? openDays() : null
    },
    resail: () => pickSail(sails().at(-1)), days: openDays, rightNow: () => $('whenNow').click(),
    points(all = ['ana', 'bo']) { const put = (kind, name, more) => log.set(`${today}-${kind}-${name}`, { date: today, kind, who: name, ...more }); for (const p of all) { put('lap', p, { pennants: 3, ms: 9e4 }); put('real', p, { pennants: 2, ms: 9e4 }); for (const g of GAMES) log.set(`${today}-game-${g.key}-${p}`, { date: today, kind: 'game', who: p, game: g.key, score: 1, of: 1 }) } for (let i = 1; i < 130; i++) log.set(`${shift(today, -i)}-lap-ana`, { date: shift(today, -i), kind: 'lap', who: 'ana', pennants: 3, ms: 9e4 }); log.set(`${shift(today, -7)}-lap-bo`, { date: shift(today, -7), kind: 'lap', who: 'bo', pennants: 3, ms: 9e4 }); put('feat', 'ana', { did: ['called', 'trim', 'jibe', 'rescue', 'night'] }); renderLog() },
    /** The finish with new badges on it, a few at a time. */
    win(from, to) { $('earned').hidden = false; showWon(Rk.BADGES.slice(from, to)) }, badges: Rk.BADGES.length,
    /** The tags of the 3D view, for a page without one: the horizon at a third of the free water, and every boat straight ahead. */
    see() { const w = stage.clientWidth, y = water[0] + (stage.clientHeight - water[0] - water[1]) / 3; tagBoats(water[0], water[1], (x, z, up) => { const f = Math.max(1, z - boat.z + 900), k = 700 / f; return { x: w / 2 + (x - boat.x) * k, y: y - up * k, metre: k } }) },
    /** Other boats: every rule you can hear, with real ones and their credits, or without. */
    boats(real) {
      this.sail('real'); const w = waterAt()
      around = real ? { key: `${w.lat},${w.lon}`, at: Date.now(), origin: course.spot.at, from: Object.keys(CREDIT), boats: Array.isArray(real) ? real : [{ kind: 'liner', word: 'Passenger ship', name: 'Wilhelmina Mammoth W', e: 900, n: 700, h: 90, v: 11 }, { kind: 'fishing', word: 'Fishing boat', e: -700, n: 500, h: 20, v: 6 }] } : { key: '', at: 0, boats: [], from: [], failed: true }
      putBoats(); const me = { kind: 'sloop', x: 0, z: 0, h: 45, v: 5 }, at = (o) => ({ kind: 'sloop', x: 60, z: 60, h: -45, v: 5, ...o }), long = 'Passenger ship behind you. '
      return [T.duty(me, at({})), T.duty({ ...me, h: -45 }, at({ h: 45, x: -60 })), T.duty(me, at({ kind: 'motor', h: -90 })), T.duty(me, at({ kind: 'ferry' })), T.duty(me, at({ kind: 'liner' })), T.duty(me, at({ kind: 'fishing' })), T.duty(me, at({ kind: 'tug' })), T.duty(me, at({ real: true })), T.duty(me, at({ real: true, job: 'navy' })), T.duty(me, at({ kind: 'rescue' })), T.duty(me, at({ kind: 'pilot' })), T.duty({ ...me, v: 7 }, at({ kind: 'motor', x: 40, z: 40, h: 45, v: 3 })), T.duty(me, at({ x: 60, z: 10, h: 45 })), T.duty(me, at({ x: -60, z: -10, h: 45 }))].map(([, why]) => long + why).concat(T.TOUCH.tacked, T.TOUCH.theirs, T.TOUCH.soft, T.TOUCH.yours(T.duty(me, at({ real: true }))[1]), CIRCLE, 'You had to give way there. Turn early, and so much that they can see it.')
    },
    /** Two boats held close together on the chart, with so many centimeters of water between them, and none when they touch. kind: any of the fleet, or live for a race. */
    kinds: Object.keys(FLEET),
    beside(kind = 'sloop', water = 300, turn = 70, round = 60) {
      clearInterval(pinned); const race = kind === 'live'; if (race) this.against('Bo'); else this.sail('real'); showChart(); const o = race ? live.boat : { kind, straight: true, v: 0 }, h = boat.h, { x, z } = boat; if (!race) { boat.traffic = { others: [o], met: new Map(), us: true }; boat.others = [o]; boat.risk = S.risks(today) }
      const a = (h + round) * Math.PI / 180, at = (d) => ({ kind: race ? 'sloop' : kind, x: x + Math.sin(a) * d, z: z + Math.cos(a) * d, h: S.norm(h - turn) }); let low = 0, high = 400; for (let i = 0; i < 40; i++) { const d = (low + high) / 2; if (between({ x, z, h }, at(d)).d < water / 100) low = d; else high = d }
      const hold = () => { const p = at(high); Object.assign(boat, { x, z, h, v: 0, turn: 0 }); if (race) live.rival.hear(L.pack({ ...p, v: 0, turn: 0, next: 0 }, live.t, false, [])); else Object.assign(o, p, { v: 0 }) }
      hold(); pinned = setInterval(() => state === 'race' ? hold() : clearInterval(pinned), 8)
    },
    /** A call on the radio from every kind of ship that calls, before you answer (-1) and after. */
    airs: Object.keys(FLEET).filter(calls).flatMap((kind) => [-1, 0, 1].map((answer) => ({ kind, answer }))),
    air({ kind, answer }) { this.sail('real'); const o = { kind, x: 60, z: 90, h: 200, v: 5, seed: 1, straight: true }; boat.traffic = { others: [o], met: new Map(), air: { o, at: 20, told: 0, ...talk(o, { x: 0, z: 0, h: 45 }, nameFor(o)) } }; boat.t = 20; scold = 0; $('note').textContent = ''; $('coach').textContent = ''; answer < 0 ? hud() : answerAir(answer) },
    /** Everything the pelican says, one at a time. */
    lines: Object.entries(Pel.LINES).flatMap(([k, l]) => l.say.map((_, i) => [k, i])), warnings: [...Pel.WARNINGS, Pel.TOLD], warn(line) { options.brack = true; brack({ kn: 12 }, line) }, drip,
    says([k, i]) { const l = Pel.LINES[k]; options.brack = true; brack({ kn: 22 }, { id: `${k}:${i}`, mood: l.mood, text: l.say[i].replace('{kn}', 22) }) },
    /** Something missed yesterday, from every game and two lessons. */
    missed() { const d = shift(today, -1), miss = ['lesson:tack', 'lesson:mob', ...new Set(games.tour().games().map((g) => g.id).filter((id, i) => i % 9 === 0))]; for (const k of ['tack', 'mob']) log.set(`${d}-lesson-${k}-ana`, { date: d, kind: 'lesson', who: 'ana', lesson: k }); log.set(`${d}-again-ana`, { date: d, kind: 'again', who: 'ana', miss, ok: [] }); lessonKey = null; this.who('ana'); this.show('learn'); renderGames() },
    /** A harbor nobody has to ask for: open water to the west, two breakwaters and a few docks. */
    haven(name = 'Marina Bay Yacht Harbor') {
      setState('menu'); mode = 'real'; const at = there ?? HOME, line = (...p) => p.map((v) => v * 2), data = { half: 1300, land: [line(300, 1300, 300, 160, 620, 160, 620, -160, 300, -160, 300, -1300, 1300, -1300, 1300, 1300)], coast: [line(300, 1300, 300, 160, 620, 160, 620, -160, 300, -160, 300, -1300)], walls: [['rock', ...line(300, 160, 180, 120, 180, 30)], ['rock', ...line(300, -160, 180, -120, 180, -30)], ['pontoon', ...line(420, 160, 420, 60)], ['pontoon', ...line(620, 0, 520, 0)], ['pier', ...line(420, -160, 420, -60)]], lights: [['red', 360, -60], ['green', 360, 60]] }
      haven = openHarbor({ name, lat: at.lat, lon: at.lon }, null, cleanHarbor(data)); set('real'); return haven
    },
    /** A real harbor, by its place. And a robot that sails into it in eight winds, to see which ones work. */
    async visit(lat, lon, name = 'Here', wind = 200) { setState('menu'); mode = 'real'; this.own({ kn: 9, from: +wind }); openHavens(); await pickHaven({ name, lat: +lat, lon: +lon }); if ($('havens').open) throw Error($('havenSay').textContent) },
    trial(robot, kn = 9, only = null) {
      const log = []; return (only === null ? Array.from({ length: 8 }, (_, i) => i * 45) : [only]).map((from) => { const c = makeHarbor({ ...hours()[0], kn, gust: kn, from }, today, there, haven); if (!c) return `${from}: no berth`; c.blocked = (x, z) => blocked(c.spot, x, z); const b = S.newBoat(c), helm = robot(c, S); while (!b.done && b.t < 900) { S.step(b, c, helm(b, 1 / 30), 1 / 30); b.events.length = 0; if (only !== null && b.t > log.length * 10) log.push([b.x, b.z, b.h, b.v * 10, b.a, b.next, b.knocks ?? 0].map(Math.round).join(' ')) } return (only === null ? '' : `${JSON.stringify([c.berth, c.marks, c.start])} ${log.slice(0, 40).join(' | ')} `) + `${from}: ${b.done ? 'in' : `mark ${b.next} of ${c.marks.length - 1}`} ${Math.round(b.t)}s par ${c.berth.par}, bumps ${b.knocks ?? 0}, aground ${b.aground ?? 0}, narrowest ${Math.round(c.berth.tight * 2)} m, dock ${Math.round(c.berth.a)}° off the wind, ${c.marks.length} marks` })
    },
    /** The same, sailed by a clumsy person who follows the tips and takes help when it's offered. */
    people(person, kn = 9) {
      return Array.from({ length: 8 }, (_, i) => i * 45).map((from) => `${from}: ` + [1, 2].map((hand) => {
        const c = makeHarbor({ ...hours()[0], kn, gust: kn, from }, today, there, haven); if (!c) return 'no berth'; c.blocked = (x, z) => blocked(c.spot, x, z); const b = S.newBoat(c), helm = person(c, S, pilot, hand * 100 + from)
        while (!b.done && b.t < 1500) { S.step(b, c, helm(b, 1 / 30), 1 / 30); b.events.length = 0; const help = helpFor(b, c); if (help) takeHelp(b, c, help, S) }
        return `${b.done ? 'docked' : `NOT in, mark ${b.next} of ${c.marks.length - 1}`} ${Math.round(b.t)}s of ${c.berth.par}, ${b.knocks ?? 0} bumps, ${b.tries ?? 0} again, ${b.tows ?? 0} tows`
      }).join(' | '))
    },
    /** The button for help, as it stands there after a miss or outside in a hard wind. */
    /** Realistic with another length. */
    far(key) { setState('menu'); mode = 'real'; options.far = key; set('real'); return course.far },
    help(kind) { setCourse(); stageCourse = course; place0(); boat.next = kind === 'again' ? course.marks.length - 1 : 0; boat.missed = kind === 'again'; boat.trouble = 2; if (kind === 'again') S.putBoat(boat, { x: course.berth.x + 30, z: course.berth.z }); setState('race'); hud(); return Object.values(SAY) },
    port: () => haven, pilot: () => Object.values(SAY), docked() { setCourse(); stageCourse = course; place0(); boat.t = 252; boat.tacks = 3; boat.knocks = 2; asked = 2; finish() },
    havens(list, say) { if (!$('havens').open) $('havens').showModal(); $('havenSay').textContent = say ?? ''; $('havenList').replaceChildren(...list.map(havenRow)) },
    been(list = ['Llanfairpwllgwyngyll', 'Oslo', 'Bilbao', 'Sydney'].map((name) => ({ name, where: 'Somewhere by the sea', country: 'NO', lat: 0, lon: 0 }))) { been4 = list },
    where(list) { openWhere(); if (list) $('whereList').replaceChildren(...list.map(placeRow)) }, home() { goHome(); set('real') },
    /** The look round the controls, at one of its steps, before you've tried it or after. Gives back how many steps there are. */
    controls(i = 0, did = false) {
      if (state !== 'race' || !course.tour) { setState('menu'); touring = true; start() }
      boat.stage = +i; boat.tried = null; options.gauges = false; tourOn(); coached = ''; coachAt = -9; $('note').textContent = ''; $('flash').className = ''; if (did) { boat.tried = stage.dataset.lit; if (boat.tried === 'dial') this.gauges(true) } else showGauges()
      hud(); return course.steps.length
    },
    toured() { this.controls(0); finish() },
    gap(t = 12.4, at = 0) { splits = [boat.t - +t, 0, 0]; boat.next = 1; sayGap(); gapTill = Infinity; hud() },
    done(key, n) { go(key); setCourse(); stageCourse = course; place0(); boat.t = 252; boat.tacks = 3; record = Array.from({ length: 1515 }, (_, i) => i % 360); asked = n; finish() },
    /** The window with your lap in it, once the picture is there. */
    sends() { if (!lapPic) return false; showLap(); return $('lapPic').decode().then(() => true) },
    /** Somebody's dare, as the link brings it: with the longest name, or without one, and one that came apart on the way. */
    dare(name = 'Maximiliane Ros', days = 0) { setState('menu'); dare = name === null ? null : { date: shift(today, -days), ms: 252000, name, two: false, step: 2, track: Array.from({ length: 381 }, (_, i) => i % 360) }; dareNote = dare ? '' : 'That dare couldn’t be read. Part of the link may be missing, so ask for it again.'; set('daily') }, noDare() { dare = null; dareNote = '' },
    ...games.tour(),
  }
  import('./walk.js')
}
