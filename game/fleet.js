// The kinds of boat you meet out there: how big each one is, how it's called, and where its lights sit. One list, for the rules, the
// chart, the 3D view and the lights. What they look like is in nalu/fleet.js. No page code in here.
/* long, beam: metres. big: it can't turn or stop for a sailboat. huge: over a hundred metres. pace: knots, for the made-up ones. far: how far off its lights are made to be seen, 1 is a small boat's.
   nose: where the bow reaches full width, 0 at the bow to 1 at the stern. tail: how wide the stern still is.
   Lamps are metres to starboard, up and forward. An engine has a white light up the mast, and from 50 metres two (rules 20 to 25). */
export const FLEET = {
  sloop: { long: 7.8, beam: 2.4, word: 'Sailboat', far: 1, torch: 1.3, red: [-0.35, 1.55, 3.9], green: [0.35, 1.55, 3.9], stern: [0, 1.1, -4.7] },
  motor: { long: 10.4, beam: 3.4, nose: 0.62, tail: 0.8, word: 'Motorboat', far: 1.2, torch: 1.3, red: [-1.3, 2.35, 1.2], green: [1.3, 2.35, 1.2], stern: [0, 1.25, -5.1], mast: [[0, 4.95, -1.5]] },
  fishing: { long: 17, beam: 5.4, nose: 0.5, tail: 0.84, word: 'Fishing boat', big: true, pace: 4, far: 2, torch: 1.8, red: [-1.75, 4.9, 2.2], green: [1.75, 4.9, 2.2], stern: [0, 3.1, -8.4], mast: [[0, 8.6, 1.2]] },
  tug: { long: 28, beam: 10, nose: 0.42, tail: 0.72, word: 'Tugboat', big: true, pace: 7, far: 3, torch: 2.4, red: [-3.3, 8.3, 4], green: [3.3, 8.3, 4], stern: [0, 3.6, -13.6], mast: [[0, 14.2, 2.2]] },
  ferry: { long: 38, beam: 10, nose: 0.2, tail: 0.94, word: 'Ferry', big: true, pace: 14, far: 4, torch: 2.8, red: [-3.2, 8.2, 9.2], green: [3.2, 8.2, 9.2], stern: [0, 6, -18.4], mast: [[0, 13, 6.2]] },
  coaster: { long: 88, beam: 13.4, nose: 0.2, tail: 0.9, word: 'Cargo ship', big: true, far: 6, torch: 4.5, red: [-6.8, 15.7, -30.2], green: [6.8, 15.7, -30.2], stern: [0, 6.7, -43.7], mast: [[0, 16, 36], [0, 23.7, -34]] },
  ship: { long: 180, beam: 28, nose: 0.2, tail: 0.9, word: 'Cargo ship', big: true, huge: true, pace: 9, far: 9, torch: 7, red: [-13.8, 30.5, -62], green: [13.8, 30.5, -62], stern: [0, 12.5, -89.5], mast: [[0, 25, 80], [0, 38.9, -66]] },
  tanker: { long: 183, beam: 32, nose: 0.18, tail: 0.9, word: 'Tanker', big: true, huge: true, pace: 8, far: 9, torch: 7, red: [-15.8, 27.5, -61], green: [15.8, 27.5, -61], stern: [0, 11, -91], mast: [[0, 21, 82], [0, 35, -65]] },
  liner: { long: 240, beam: 32, nose: 0.32, tail: 0.88, word: 'Passenger ship', big: true, huge: true, pace: 11, far: 9, torch: 7, red: [-16.8, 31, 72], green: [16.8, 31, 72], stern: [0, 17, -118.5], mast: [[0, 46, 58], [0, 57, -20]] },
}
export const kindOf = (kind) => FLEET[kind] ?? null
export const isBig = (kind) => !!FLEET[kind]?.big
export const isHuge = (kind) => !!FLEET[kind]?.huge

/* The outline of each kind from above. The chart draws it and contact.js judges a touch by it, so what looks like a touch is one, and
   nothing else is. Points all the way round: across from -1 to 1 in half beams, along from 0 at the bow to 1 at the stern. fine: points to a curve. */
const curve = (n, a, b, c, d) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]) })
const SLOOP = 9.1250, lines = new Map()   // the widest the curve gets, so that the hull is as wide as its beam
export function outline(kind, fine = 8) {
  const key = kind + fine; if (lines.has(key)) return lines.get(key)
  const { nose, tail } = FLEET[kind] ?? {}, side = !nose ? curve(fine * 2, [0, 0], [9 / SLOOP, 14 / 54], [11 / SLOOP, 32 / 54], [7.5 / SLOOP, 1])
    : [...curve(fine, [0, 0], [0.6, nose * 0.12], [1, nose * 0.6], [1, nose]), ...curve(4, [1, 0.9], [1, 0.9 + 0.2 / 3], [1 - (1 - tail) / 3, 1], [tail, 1])]
  const all = [...side, ...side.slice(1).reverse().map(([x, l]) => [-x, l])]; lines.set(key, all); return all
}
