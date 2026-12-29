// Signal flags of the International Code, one for each badge's first letter. Drawn from the flags' own plain shapes.
const R = '#c8102e', B = '#0b4ea2', Y = '#ffd100', W = '#fff', K = '#16202a'
const box = (x, y, w, h, c) => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${c}"/>`, all = (c) => box(0, 0, 24, 18, c)
const DRAW = {
  C: all(B) + box(0, 3.6, 24, 10.8, W) + box(0, 7.2, 24, 3.6, R), D: all(Y) + box(0, 4.5, 24, 9, B), E: box(0, 0, 24, 9, B) + box(0, 9, 24, 9, R), H: box(0, 0, 12, 18, W) + box(12, 0, 12, 18, R),
  J: all(B) + box(0, 6, 24, 6, W), K: box(0, 0, 12, 18, Y) + box(12, 0, 12, 18, B), L: all(Y) + box(12, 0, 12, 9, K) + box(0, 9, 12, 9, K), N: all(W) + [0, 1, 2, 3].flatMap((r) => [0, 1].map((c) => box(((r % 2) + 2 * c) * 6, r * 4.5, 6, 4.5, B))).join(''),
  O: all(Y) + `<path d="M0 0H24V18Z" fill="${R}"/>`, Q: all(Y), R: all(R) + box(9.6, 0, 4.8, 18, Y) + box(0, 6.6, 24, 4.8, Y), S: all(W) + box(6, 4.5, 12, 9, B), T: box(0, 0, 8, 18, R) + box(8, 0, 8, 18, W) + box(16, 0, 8, 18, B),
}
export const LETTERS = Object.keys(DRAW)
export const flag = (letter) => `<svg class="flag" viewBox="-1 -1 26 20" aria-hidden="true">${DRAW[letter]}<path d="M0 0h24v18H0Z" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"/></svg>`
