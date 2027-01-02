// A small marine radio to hold in your hand: what its knobs do, and how it looks. Nothing on it sends anything. What happens in a call is in call.js.
/* The channels you can turn to, with the use the US Coast Guard gives each. Other countries use some of them for other things. */
export const CHANNELS = [[6, 'Ship to ship, for safety'], [9, 'Calling'], [13, 'Ships and bridges'], [14, 'Harbor traffic'], [16, 'Calling, and danger'], ['22A', 'The Coast Guard'], [68, 'Talk'], [69, 'Talk'], [70, 'No talking. Digital calls'], [71, 'Talk'], [72, 'Talk'], ['78A', 'Talk']]
export const USE = Object.fromEntries(CHANNELS), TOP = 10, NOISE = 4, DEAF = 8   // the knobs go from 0 to TOP. Under NOISE you hear the hiss, from DEAF on you miss weak calls
/** A radio as you pick it up: on, quiet, on 16 and at full power, but for what the call says. */
export const pickUp = (start = {}) => ({ vol: 6, sq: 5, ch: 16, high: true, sending: false, heard: 0, ...start })
export const isOn = (r) => r.vol > 0
export const hisses = (r) => isOn(r) && !r.sending && r.sq < NOISE
export const turnTo = (r, knob, v) => { r[knob] = Math.min(TOP, Math.max(0, Math.round(v))); r.heard = 0; return r[knob] }
export const step = (r, way) => { const i = CHANNELS.findIndex(([n]) => n === r.ch); r.ch = CHANNELS[(i + way + CHANNELS.length) % CHANNELS.length][0]; r.heard = 0 }
/** What stands between you and the call, in words, or null. want: the channel the others are on, or null while you still set it up. */
export function trouble(r, want) {
  if (want === null) return null
  if (!isOn(r)) return 'The radio is off. Turn up the volume.'
  if (r.ch !== want) return r.ch === 70 ? 'Nobody can talk on 70. It’s for digital calls. Go to ' + want + '.' : `You’re on ${r.ch}, and they’re on ${want}. Go to ${want}.`
  return hisses(r) ? 'You only hear noise. Turn up the squelch until it stops.' : !r.sending && r.sq >= DEAF ? 'The squelch is too high, and weak calls don’t get through. Turn it back a little.' : null
}
/** Has your hand done it? LISTEN: seconds with the channel open and your mouth shut. */
export const LISTEN = 2
export function did(hands, r) {
  if (typeof hands === 'number') return isOn(r) && r.ch === hands
  return { on: isOn(r), squelch: isOn(r) && !r.sending && r.sq >= NOISE && r.sq < DEAF, low: isOn(r) && !r.high, listen: r.heard >= LISTEN, 'let go': !r.sending, turn: false }[hands]
}
/** Why it isn't done, when there's more to say than the step itself. */
export const why = (hands, r) => hands === 'squelch' && r.sq >= DEAF ? 'Too far. Now weak calls stay out too. Turn it back a little.' : hands !== 'on' && !isOn(r) ? 'The radio is off. Turn up the volume.' : r.sending && hands !== 'let go' && hands !== 'turn' ? 'Let go of the button first.' : null
/** What the display says it's doing. */
export const doing = (r, coming) => !isOn(r) ? '' : r.sending ? 'SENDING' : coming ? 'RECEIVING' : hisses(r) ? 'NOISE' : 'QUIET'

const X = { vol: 92, sq: 168 }
/** The radio, in a drawing 300 wide. The buttons lie on top of it: see call.js. */
export const body = () => `<svg viewBox="0 0 300 278" aria-hidden="true"><path d="M222 46V-190q0-9 9-9h6q9 0 9 9V46Z" fill="#0c2030" stroke="#3b657f" stroke-width="1.5"/><path d="M216 46V18q0-5 5-5h26q5 0 5 5V46Z" fill="#17344a"/>
${Object.entries(X).map(([k, x]) => `<path d="M${x - 30} 46V12q0-6 6-6h48q6 0 6 6V46Z" fill="#0c2030"/><path d="M${x - 21} 15V40M${x - 13} 15V40M${x + 13} 15V40M${x + 21} 15V40" stroke="#3b657f" stroke-width="3"/><circle cx="${x}" cy="27" r="11" fill="#17344a"/><path data-knob="${k}" d="M${x} 27V17" stroke="#ff8a4a" stroke-width="4" stroke-linecap="round" style="transform-origin:${x}px 27px"/>`).join('')}
<path d="M34 72Q34 42 64 42H262Q292 42 292 72V900H34Z" fill="#17344a"/><path d="M34 72Q34 42 64 42H262Q292 42 292 72" fill="none" stroke="#3b657f" stroke-width="3"/><path d="M285 80V900" stroke="#0c2030" stroke-width="6"/>
<rect x="71" y="68" width="210" height="102" rx="11" fill="#0c2030"/><g stroke="#0c2030" stroke-width="6" stroke-linecap="round">${Array.from({ length: 7 }, (_, i) => `<path d="M98 ${297 + i * 15}H254"/>`).join('')}</g></svg>`

const C = ['#e2520c', '#2f86c9', '#14784a', '#c9a06a', '#6d8a9c'], box = (x, y, w, h, c) => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${c}"/>`, row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('')
const hull = (top = 148, bow = 266) => `<path d="M34 ${top}H${bow}L${bow - 12} 184H46Z" fill="#17344a"/><path d="M${34 + (166 - top) / 3} 166H${bow - 6}L${bow - 12} 184H46Z" fill="#8e2f20"/>`, house = (x, y, w, h) => box(x, y, w, h, '#fffaf0') + box(x - 3, y + 2, w + 6, 7, '#17344a'), funnel = (x, y) => box(x, y, 7, 15, '#e2520c')
const windows = (x, y, n) => row(n, (i) => box(x + i * 11, y, 6, 5, '#2c536d'))
/** The boat that calls, from the side, by its kind in radio.js. */
export const SHIPS = {
  cargo: () => hull() + row(4, (i) => box(74 + i * 44, 141, 36, 7, '#c9a06a') + `<path d="M${92 + i * 44} 141V108l18 14" stroke="#e2a10c" stroke-width="4" fill="none"/>`) + house(40, 104, 22, 44) + funnel(47, 89),
  boxes: () => row(9, (i) => row(2 + (i * 7) % 3, (j) => box(66 + i * 20, 139 - j * 10, 18, 9, C[(i * 3 + j * 2) % 5]))) + hull() + house(40, 98, 20, 50) + funnel(47, 83),
  tanker: () => hull(154) + `<path d="M70 149H254M70 143H240" stroke="#c9a06a" stroke-width="3"/>` + row(5, (i) => box(84 + i * 34, 140, 5, 14, '#6d8a9c')) + box(158, 128, 8, 26, '#6d8a9c') + house(40, 108, 24, 46) + funnel(48, 93),
  ferry: () => hull(156, 250) + box(50, 132, 184, 24, '#fffaf0') + box(66, 116, 146, 16, '#fffaf0') + windows(60, 141, 15) + windows(76, 121, 12) + house(176, 102, 30, 14) + funnel(104, 101),
  cruise: () => hull(150) + row(5, (i) => box(50 + i * 6, 139 - i * 11, 196 - i * 16, 10, '#fffaf0') + windows(56 + i * 6, 142 - i * 11, 17 - i)) + funnel(104, 80) + box(96, 86, 24, 9, '#e2520c'),
  cars: () => hull(150) + `<path d="M40 150V106H250L262 124V150Z" fill="#fffaf0"/>` + row(9, (i) => box(58 + i * 20, 134, 12, 4, '#2c536d')) + house(214, 94, 28, 12) + funnel(62, 91),
  tug: () => `<path d="M92 150Q150 158 214 138L206 184H100Z" fill="#17344a"/><path d="M96 168H208L206 184H100Z" fill="#8e2f20"/>` + house(146, 110, 36, 38) + windows(150, 124, 3) + funnel(128, 124) + box(160, 96, 4, 14, '#17344a') + row(5, (i) => `<circle cx="${112 + i * 22}" cy="${162 - i * 2}" r="6" fill="#0c2030"/>`),
}
export const ship = (kind) => `<svg class="ship" viewBox="30 78 240 110" aria-hidden="true">${SHIPS[kind]?.() ?? ''}</svg>`
export const scene = () => `<svg class="scene" viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path class="sky" d="M-600-600H1000V200H-600Z"/><path class="land" d="M-600 168Q-300 150-80 162T180 158 420 165 1000 155V200H-600Z"/><path class="water" d="M-600 180H1000V1080H-600Z"/><path class="waves" d="M-10 204h46M90 212h70M250 205h40M330 222h60M20 236h50M200 240h70M-90 222h50M440 208h60"/></svg>`
