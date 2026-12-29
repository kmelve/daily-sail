// A sloop seen from the side, bow to the right, in a 400 by 500 box, and one big mainsail. Each question shows the part of it
// that it's about, as large as there's room for.
// Each part has a shape to draw and to tap: poly, line or spot [x, y, radius].

const L = (...points) => ({ line: points })
const AREA = (...points) => ({ poly: points })
const SPOT = (x, y, r) => ({ spot: [x, y, r] })

const hull = [[60, 360], [140, 361], [250, 358], [374, 350], [352, 384], [318, 404], [250, 418], [180, 420], [112, 412], [72, 398]]
const main = [[228, 294], [104, 299], [112, 270], [140, 200], [178, 124], [227, 52]]
const jib = [[360, 340], [250, 316], [244, 200], [240, 84]]

export const BOAT = {
  hull: { name: 'Hull', what: 'The floating body that everything else is built on.', shape: AREA(...hull) },
  bow: { name: 'Bow', what: 'The front end. Bow line, bow wave, off the bow.', shape: SPOT(362, 358, 22) },
  stern: { name: 'Stern', what: 'The back end. The flat panel across it is the transom.', shape: SPOT(68, 372, 20) },
  keel: { name: 'Keel', what: 'Stops the boat from sliding sideways, and its weight keeps you from capsizing.', shape: AREA([176, 420], [254, 418], [240, 484], [198, 484]) },
  rudder: { name: 'Rudder', what: 'Steers the boat, but only with water moving past it.', shape: AREA([52, 378], [70, 384], [72, 456], [50, 456]) },
  tiller: { name: 'Tiller', what: 'The lever on the rudder. Push it one way and the bow goes the other.', shape: L([58, 352], [122, 338]) },
  cockpit: { name: 'Cockpit', what: 'Where you steer and trim. Sit on the windward side, below the boom.', shape: AREA([84, 356], [152, 356], [148, 374], [90, 374]) },
  companionway: { name: 'Companionway', what: 'The way down into the cabin.', shape: AREA([158, 334], [172, 334], [172, 358], [158, 358]) },
  stanchion: { name: 'Stanchion', what: 'An upright post that holds the lifeline.', shape: L([300, 356], [300, 326]), also: [L([262, 357], [262, 328]), L([112, 360], [112, 331])] },
  lifeline: { name: 'Lifeline', what: 'A wire round the deck, about two feet up, to keep you aboard.', shape: L([72, 331], [112, 331], [262, 328], [300, 326], [344, 324]) },
  pulpit: { name: 'Pulpit', what: 'The metal frame at the bow or stern that the lifelines end in.', shape: L([340, 352], [344, 324], [380, 322], [366, 350]) },
}
export const RIG = {
  mast: { name: 'Mast', what: 'The tall pole that holds the sails up.', shape: L([232, 332], [232, 42]) },
  boom: { name: 'Boom', what: 'The pole along the bottom of the mainsail. It swings, so keep your head below it.', shape: L([232, 302], [92, 307]) },
  gooseneck: { name: 'Gooseneck', what: 'The joint where the boom meets the mast.', shape: SPOT(232, 302, 9) },
  mainsail: { name: 'Mainsail', what: 'The big sail behind the mast. Say “mains’l”.', shape: AREA(...main) },
  jib: { name: 'Jib', what: 'The sail in front of the mast.', shape: AREA(...jib) },
  forestay: { name: 'Forestay', what: 'The wire from the mast to the bow. It stops the mast from falling back.', shape: L([234, 58], [368, 350]) },
  backstay: { name: 'Backstay', what: 'The wire from the masthead to the stern.', shape: L([231, 42], [62, 360]) },
  shroud: { name: 'Shroud', what: 'A wire that holds the mast up sideways. Also the best handhold when you step aboard.', shape: L([232, 62], [212, 182], [208, 352]) },
  spreader: { name: 'Spreader', what: 'A strut that pushes the shroud out from the mast, so it pulls at a better angle.', shape: L([232, 174], [210, 183]) },
  mainsheet: { name: 'Mainsheet', what: 'Trims the mainsail by letting the boom out or hauling it in.', shape: L([112, 307], [104, 332], [122, 332], [112, 356]) },
  jibsheet: { name: 'Jibsheet', what: 'Trims the jib. There’s one on each side and you use the leeward one.', shape: L([250, 316], [196, 345], [146, 350]) },
  vang: { name: 'Boom vang', what: 'Holds the boom down when the mainsheet is let out.', shape: L([190, 304], [230, 329]) },
  lift: { name: 'Topping lift', what: 'Holds the boom up when the mainsail is down.', shape: L([230, 42], [93, 305]) },
  furler: { name: 'Roller furler', what: 'The drum that rolls the jib up round the forestay.', shape: SPOT(364, 343, 9) },
  fly: { name: 'Masthead fly', what: 'The little arrow on top. It points at the wind you feel on the boat.', shape: L([214, 32], [252, 32]) },
}
export const SAIL = {
  head: { name: 'Head', what: 'The top corner. The halyard pulls it up.', shape: SPOT(300, 40, 20) },
  tack: { name: 'Tack', what: 'The bottom front corner, fixed to the boat before you hoist.', shape: SPOT(300, 440, 20) },
  clew: { name: 'Clew', what: 'The bottom back corner. The control lines pull here.', shape: SPOT(72, 452, 20) },
  luff: { name: 'Luff', what: 'The front edge. It meets the wind first, so it flutters first.', shape: L([302, 74], [302, 406]) },
  leech: { name: 'Leech', what: 'The back edge, where the wind leaves the sail.', shape: L([272, 74], [196, 180], [124, 312], [82, 418]) },
  foot: { name: 'Foot', what: 'The bottom edge, along the boom.', shape: L([106, 451], [266, 443]) },
  batten: { name: 'Batten', what: 'A thin slat in a pocket that keeps the back edge from flapping.', shape: L([128, 310], [196, 322]), also: [L([192, 192], [248, 204]), L([94, 392], [170, 402])] },
}
export const SETS = [
  { key: 'boat', title: 'The boat', parts: BOAT, box: '40 304 350 190' },
  { key: 'rig', title: 'The rig', parts: RIG, box: '42 14 350 382' },
  { key: 'sail', title: 'The sail', parts: SAIL, box: '36 4 296 478' },
]

const NS = 'http://www.w3.org/2000/svg'
const node = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (text) n.textContent = text; return n }
const d = (points, close) => 'M' + points.map((p) => p.join(' ')).join('L') + (close ? 'Z' : '')

export function drawBoat(set) {
  const svg = node('svg', { viewBox: set.box, class: 'boat', role: 'img', 'aria-label': set.key === 'sail' ? 'A mainsail' : 'A sailboat from the side' })
  const add = (cls, attrs, tag = 'path') => svg.append(node(tag, { class: cls, ...attrs }))
  if (set.key === 'sail') {
    add('spar', { d: 'M312 14V474' }); add('spar', { d: 'M316 458L52 472' })
    add('cloth', { d: 'M300 40C250 90 160 220 72 452L300 440Z' })
    add('seam', { d: 'M258 92L301 98M206 164L301 178M158 244L301 262M118 326L301 346M88 404L301 424' })
    for (const b of [SAIL.batten.shape, ...SAIL.batten.also]) add('slat', { d: d(b.line) })
  } else {
    add('water', { x: 0, y: 398, width: 400, height: 102 }, 'rect')
    add('fin', { d: d(BOAT.keel.shape.poly, true) }); add('fin', { d: d(BOAT.rudder.shape.poly, true) })
    add('hull', { d: 'M60 360Q200 368 374 350Q350 400 250 418L180 420Q100 416 72 398Z' })
    add('cabin', { d: 'M158 361L160 334L252 332L280 357Z' }); add('dark', { d: d(BOAT.companionway.shape.poly, true) }); add('dark', { d: 'M84 361L152 361L146 368L90 368Z' })
    add('wire', { d: d(RIG.backstay.shape.line) }); add('wire', { d: d(RIG.forestay.shape.line) })
    add('cloth', { d: 'M228 294L104 299Q134 180 227 52Z' }); add('cloth', { d: 'M360 340L250 316Q250 180 240 84Z' })
    add('wire thin', { d: d(RIG.lift.shape.line), 'stroke-dasharray': '5 4' })
    add('spar', { d: d(RIG.mast.shape.line) }); add('spar', { d: d(RIG.boom.shape.line) })
    add('wire', { d: d(RIG.shroud.shape.line) }); add('spar slim', { d: d(RIG.spreader.shape.line) })
    add('line', { d: d(RIG.mainsheet.shape.line) }); add('line', { d: d(RIG.jibsheet.shape.line) }); add('line', { d: d(RIG.vang.shape.line) })
    add('wire', { d: d(BOAT.lifeline.shape.line) }); for (const s of [BOAT.stanchion.shape, ...BOAT.stanchion.also]) add('rail', { d: d(s.line) })
    add('rail', { d: d(BOAT.pulpit.shape.line) }); add('rail', { d: 'M96 360L72 331L58 331L62 360' })
    add('wood', { d: d(BOAT.tiller.shape.line) })
    add('knob', { cx: 232, cy: 302, r: 5 }, 'circle'); add('knob', { cx: 364, cy: 343, r: 6 }, 'circle')
    add('fly', { d: 'M232 42V32M214 32H244M252 32L242 27V37ZM214 32L208 26M214 32L208 38' })
  }
  svg.append(node('g', { class: 'glow' }))
  return svg
}
// Paint one part so it stands out.
export function glow(svg, part, tone = 'found') {
  const g = svg.querySelector('.glow')
  g.replaceChildren(...(part ? [part.shape, ...(part.also ?? [])] : []).map((s) => s.spot ? node('circle', { class: tone, cx: s.spot[0], cy: s.spot[1], r: s.spot[2] })
    : node('path', { class: tone + (s.poly ? ' area' : ''), d: d(s.poly ?? s.line, !!s.poly) })))
}

const near = (x, y, points) => {
  let best = Infinity
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], dx = points[i][0] - ax, dy = points[i][1] - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
    best = Math.min(best, Math.hypot(x - ax - k * dx, y - ay - k * dy))
  }
  return best
}
const inside = (x, y, p) => {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) hit = !hit
  return hit
}
const area = (p) => Math.abs(p.reduce((n, q, i) => { const o = p[(i + 1) % p.length]; return n + q[0] * o[1] - o[0] * q[1] }, 0)) / 2
// How far a tap is from a part. Areas count as a little further off than what lies on them, and big ones more than small ones.
export function reach(part, x, y) {
  return Math.min(...[part.shape, ...(part.also ?? [])].map((s) => s.spot ? ((far) => far <= 0 ? -1 : far + 4)(Math.hypot(x - s.spot[0], y - s.spot[1]) - s.spot[2])
    : s.line ? near(x, y, s.line) : (inside(x, y, s.poly) ? 0 : near(x, y, [...s.poly, s.poly[0]])) + (area(s.poly) < 4000 ? 8 : 12)))
}
const middle = (s) => { const p = s.poly ?? s.line, m = (i) => (Math.max(...p.map((q) => q[i])) + Math.min(...p.map((q) => q[i]))) / 2; return [m(0), m(1)] }
/** The middle of a part, for going through them with the arrow keys. */
export const centerOf = ({ shape: s }) => { const p = s.spot ? [s.spot] : s.poly ?? s.line; return [0, 1].map((i) => p.reduce((n, q) => n + q[i], 0) / p.length) }

/** Where a tap on the screen lands in the drawing, whatever its size, and how many of its units half a fingertip covers. */
export function toDrawing(svg, x, y) {
  const m = svg.getScreenCTM(), p = new DOMPoint(x, y).matrixTransform(m.inverse())
  return [p.x, p.y, FINGER / m.a]
}
export const FINGER = 22   // points: the smallest thing to tap is 44 across
const small = ({ shape: s, also }, finger) => { if (also) return false; if (s.spot) return s.spot[2] < finger; const p = s.poly ?? s.line, w = [0, 1].map((i) => Math.max(...p.map((q) => q[i])) - Math.min(...p.map((q) => q[i]))); return Math.max(...w) < 2 * finger }

// The tapped part, or the wanted one when the tap is close enough to have meant it. On a small screen a finger covers more
// of the drawing, so close enough reaches further there, and a small part always gives a whole fingertip to hit.
export function tapped(parts, wanted, x, y, finger = 0) {
  const list = Object.entries(parts).map(([key, p]) => [key, reach(p, x, y)]).sort((a, b) => a[1] - b[1])
  const part = parts[wanted]
  if (part && small(part, finger)) { const [cx, cy] = part.shape.spot ?? middle(part.shape); if (Math.hypot(x - cx, y - cy) <= finger) return wanted }
  if (list[0][1] > Math.max(30, finger + 8)) return null
  const want = list.find(([key]) => key === wanted)
  return want && want[1] <= list[0][1] + Math.max(7, finger / 2) && want[1] < Math.max(24, finger + 4) ? wanted : list[0][0]
}
