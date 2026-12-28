// The tide off Richmond for any moment, worked out on the device so it works offline.
// Tide: NOAA's harmonic constants for station 9414863, Richmond.
// Current: fitted to published predictions for Point Richmond, 0.5 mile west of.
// Not for navigation.
const rad = Math.PI / 180, HOUR = 3600e3

// Name, height in feet, phase in degrees (Pacific standard time).
const TIDE = [['M2', 1.982, 350.5], ['S2', .453, 351.4], ['N2', .41, 329.7], ['K1', 1.201, 112.3], ['M4', .03, 120.4], ['O1', .728, 104.8], ['M6', .016, 99.4], ['MK3', .033, 152.1], ['MN4', .013, 98.1], ['NU2', .089, 335.8], ['MU2', .026, 210.5], ['2N2', .043, 306.8], ['OO1', .036, 143.8], ['LAM2', .033, 347.4], ['S1', .026, 146.6], ['M1', .043, 146.3], ['J1', .056, 127.8], ['SSA', .092, 265.9], ['SA', .148, 189.3], ['MF', .085, 256.2], ['RHO', .03, 103.8], ['Q1', .128, 104.5], ['T2', .033, 331.3], ['2Q1', .013, 112.4], ['P1', .374, 111.9], ['2SM2', .013, 165.8], ['M3', .01, 56.3], ['L2', .072, 353.7], ['2MK3', .049, 101.1], ['K2', .144, 342.6], ['MS4', .013, 115]]
const MSL = 0.991 / 0.3048 // mean sea level above the chart's zero, feet

// How many turns of sun, moon and their orbits each one makes: T, s, h, p, p1, plus a
// constant, then the slow 18.6-year change it follows.
const WHEEL = {
  M2: [2, -2, 2, 0, 0, 0, 'm'], S2: [2, 0, 0, 0, 0, 0], N2: [2, -3, 2, 1, 0, 0, 'm'], K1: [1, 0, 1, 0, 0, -90, 'k'], O1: [1, -2, 1, 0, 0, 90, 'o'],
  P1: [1, 0, -1, 0, 0, 90], Q1: [1, -3, 1, 1, 0, 90, 'o'], K2: [2, 0, 2, 0, 0, 0, 'kk'], M4: [4, -4, 4, 0, 0, 0, 'mm'], M6: [6, -6, 6, 0, 0, 0, 'mmm'],
  MK3: [3, -2, 3, 0, 0, -90, 'mk'], '2MK3': [3, -4, 3, 0, 0, 90, 'mmK'], MN4: [4, -5, 4, 1, 0, 0, 'mm'], MS4: [4, -2, 2, 0, 0, 0, 'm'], NU2: [2, -3, 4, -1, 0, 0, 'm'],
  MU2: [2, -4, 4, 0, 0, 0, 'm'], '2N2': [2, -4, 2, 2, 0, 0, 'm'], OO1: [1, 2, 1, 0, 0, -90, 'x'], LAM2: [2, -1, 0, 1, 0, 180, 'm'], S1: [1, 0, 0, 0, 0, 0],
  M1: [1, -1, 1, 1, 0, -90, 'o'], J1: [1, 1, 1, -1, 0, -90, 'j'], SSA: [0, 0, 2, 0, 0, 0], SA: [0, 0, 1, 0, 0, 0], MF: [0, 2, 0, 0, 0, 0, 'f'],
  RHO: [1, -3, 3, -1, 0, 90, 'o'], T2: [2, 0, -1, 0, 1, 0], '2Q1': [1, -4, 1, 2, 0, 90, 'o'], '2SM2': [2, 2, -2, 0, 0, 0, 'm'], M3: [3, -3, 3, 0, 0, 0, 'm'], L2: [2, -1, 2, -1, 0, 180, 'm'],
}
const SLOW = { m: [1, -.037, -2.1], k: [1.006, .115, -8.9], o: [1.009, .187, 10.8], q: [1.024, .286, -17.7], x: [1.1027, .6504, -36.7], j: [1.013, .198, -12.9], f: [1.043, .414, -23.7] }

function sky(ms) {
  const d = ms / 864e5 - 10957.5, c = d / 36525 // days from noon, 1 January 2000
  return {
    T: 180 + 360 * ((ms / 864e5) % 1), s: 218.3165 + 13.17639647 * d, h: 280.4661 + .98564736 * d,
    p: 83.3532 + .11140353 * d, p1: 282.9400 + 1.7192 * c, N: (125.0445 - .05295377 * d) * rad,
  }
}
// Angle in degrees and size for one part of the tide.
export function wheel(name, at) {
  const [T, s, h, p, p1, plus, slow = ''] = WHEEL[name]
  let angle = T * at.T + s * at.s + h * at.h + p * at.p + p1 * at.p1 + plus, size = 1
  for (const k of slow === 'kk' ? 'q' : slow) {
    const [a, b, u] = SLOW[k.toLowerCase()]
    size *= a + b * Math.cos(at.N); angle += (k === 'K' ? -1 : 1) * u * Math.sin(at.N)
  }
  return [angle, size]
}
export const speedOf = (name) => { const [T, s, h, p, p1] = WHEEL[name]; return T * 15 + (s * 13.17639647 + h * .98564736 + p * .11140353 + p1 * .000047) / 24 }
export const moment = sky

// Height of the water in feet above the chart's zero.
export function height(ms) {
  const at = sky(ms)
  let sum = MSL
  for (const [name, amp, phase] of TIDE) {
    const [angle, size] = wheel(name, at)
    sum += amp * size * Math.cos((angle - phase - 8 * speedOf(name)) * rad)
  }
  return sum
}

// Current off Point Richmond, knots. Above zero it floods, to the north-northwest. Below
// zero it ebbs, to the southeast.
const FLOW = [['M2', .739, 177.4], ['S2', .167, 199.3], ['N2', .179, 143], ['K1', .249, 168.2], ['O1', .128, 170.7], ['P1', .105, 213], ['Q1', .033, 163.9], ['K2', .062, 229.3], ['M4', .061, 148.9], ['MK3', .039, 116.1], ['2MK3', .022, 96.6], ['MS4', .026, 153.4], ['MN4', .02, 101.6], ['M6', .013, 127.8], ['L2', .045, 233.8], ['J1', .016, 171.7], ['OO1', .02, 258.1], ['M1', .013, 58.4]]
export const FLOOD = 337.5, EBB = 135
export function flow(ms) {
  const at = sky(ms)
  let sum = 0.038
  for (const [name, amp, phase] of FLOW) { const [angle, size] = wheel(name, at); sum += amp * size * Math.cos((angle - phase) * rad) }
  return sum
}

// The next time a value turns (high or low water, strongest current) or crosses zero (slack).
function search(f, from, hours, hit) {
  const step = 6 * 60e3
  let a = f(from - step), b = f(from)
  for (let t = from; t < from + hours * HOUR; t += step) {
    const c = f(t + step), kind = hit(a, b, c)
    if (kind) return { t: t + (kind === 'slack' ? step * b / (b - c) : 0), v: b, kind }
    a = b; b = c
  }
  return null
}
export const nextTide = (ms) => search(height, ms, 14, (a, b, c) => b > a && b >= c ? 'high' : b < a && b <= c ? 'low' : '')
export const nextSlack = (ms) => search(flow, ms, 14, (a, b, c) => b * c <= 0 && b !== c ? 'slack' : '')
export const nextPeak = (ms) => search(flow, ms, 14, (a, b, c) => b > .1 && b > a && b >= c ? 'flood' : b < -.1 && b < a && b <= c ? 'ebb' : '')
