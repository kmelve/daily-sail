// A square to scan with a phone's camera, for an invite or for a phone of your own. It's made right here, so a code never goes to
// anyone else to be drawn. One size does it: version 5 with the lightest error correction, which holds 106 letters.
const SIZE = 37, DATA = 108, EXTRA = 26
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d }
const times = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0)
/** The bytes that let a camera mend what it couldn't read (Reed and Solomon). */
function mending(data) {
  let by = [1]; for (let i = 0; i < EXTRA; i++) { const next = [...by, 0]; by.forEach((v, j) => { next[j + 1] ^= times(v, EXP[i]) }); by = next }
  const left = [...data, ...Array(EXTRA).fill(0)]
  for (let i = 0; i < data.length; i++) { const f = left[i]; if (f) by.forEach((v, j) => { left[i + j] ^= times(v, f) }) }
  return left.slice(data.length)
}
const MASKS = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2, (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2]
/** How hard a pattern is to read: long runs, blocks of one color, shapes that look like a corner, and too much of one color. */
function trouble(m) {
  let n = 0, dark = 0
  for (const at of [(i, j) => m[i][j], (i, j) => m[j][i]]) for (let i = 0; i < SIZE; i++) {
    let run = 1, row = ''
    for (let j = 0; j < SIZE; j++) { row += at(i, j); if (j && at(i, j) === at(i, j - 1)) { if (++run === 5) n += 3; else if (run > 5) n++ } else run = 1 }
    for (let j = 0; j <= SIZE - 11; j++) if (/^(10111010000|00001011101)/.test(row.slice(j, j + 11))) n += 40
  }
  for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) { dark += m[r][c]; if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) n += 3 }
  return n + 10 * Math.floor(Math.abs(dark / SIZE / SIZE - .5) * 20)
}
/** The square as rows of 0 and 1, or null when the text is too long for it.
    @returns {number[][] | null} */
export function square(text) {
  const bytes = [...new TextEncoder().encode(text)]; if (bytes.length > DATA - 2) return null
  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map((b) => b.toString(2).padStart(8, '0')).join('') + '0000'
  const data = bits.match(/.{8}/g).map((b) => parseInt(b, 2)); for (let i = 0; data.length < DATA; i++) data.push(i % 2 ? 17 : 236)
  bits = [...data, ...mending(data)].map((b) => b.toString(2).padStart(8, '0')).join('')
  const m = Array.from({ length: SIZE }, () => Array(SIZE).fill(null)), box = (r, c, n, on) => { for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (m[r + i]?.[c + j] !== undefined) m[r + i][c + j] = on(Math.max(Math.abs(i), Math.abs(j))) }
  for (const [r, c] of [[3, 3], [3, SIZE - 4], [SIZE - 4, 3]]) box(r, c, 4, (d) => +(d !== 2 && d !== 4))
  box(30, 30, 2, (d) => +(d !== 1))
  for (let i = 8; i < SIZE - 8; i++) m[6][i] = m[i][6] = +(i % 2 === 0)
  const about = []; for (let i = 0; i < 6; i++) about.push([[8, i], [SIZE - 1 - i, 8]])
  about.push([[8, 7], [SIZE - 7, 8]], [[8, 8], [8, SIZE - 8]], [[7, 8], [8, SIZE - 7]]); for (let i = 9; i < 15; i++) about.push([[14 - i, 8], [8, SIZE - 15 + i]])
  for (const pair of about) for (const [r, c] of pair) m[r][c] = 0; m[SIZE - 8][8] = 1
  const free = []; for (let c = SIZE - 1, up = true; c > 0; c -= 2, up = !up) { if (c === 6) c--; for (let i = 0; i < SIZE; i++) for (const k of [c, c - 1]) { const r = up ? SIZE - 1 - i : i; if (m[r][k] === null) free.push([r, k]) } }
  let best = null, least = Infinity
  MASKS.forEach((mask, k) => {
    const t = m.map((row) => [...row]); free.forEach(([r, c], i) => { t[r][c] = +(bits[i] ?? 0) ^ +!mask(r, c) })
    let rest = (8 | k) << 10; for (let i = 14; i >= 10; i--) if (rest >> i & 1) rest ^= 0x537 << (i - 10)
    const says = (((8 | k) << 10) | rest) ^ 0x5412; about.forEach((pair, i) => { for (const [r, c] of pair) t[r][c] = says >> (14 - i) & 1 })
    const n = trouble(t); if (n < least) { least = n; best = t }
  })
  return best
}
/** The same as a picture: dark on white also at night, because many cameras can't read it the other way round. */
export function picture(text, says) {
  const m = square(text); if (!m) return null
  const N = 'http://www.w3.org/2000/svg', svg = document.createElementNS(N, 'svg'), path = document.createElementNS(N, 'path')
  svg.setAttribute('viewBox', `-4 -4 ${SIZE + 8} ${SIZE + 8}`); svg.setAttribute('class', 'scan'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', says); svg.setAttribute('shape-rendering', 'crispEdges')
  path.setAttribute('d', m.flatMap((row, r) => row.map((on, c) => (on ? `M${c} ${r}h1v1h-1z` : ''))).join('')); svg.append(path); return svg
}
