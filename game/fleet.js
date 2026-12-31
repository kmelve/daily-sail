// The kinds of boat you meet out there: how big each one is, how it's called, and where its lights sit. One list, for the rules, the
// chart, the 3D view and the lights. What they look like is in nalu/fleet.js. No page code in here.
/* long, beam: metres. big: it can't turn or stop for a sailboat. huge: over a hundred metres. pace: knots, for the made-up ones. far: how far off its lights are made to be seen, 1 is a small boat's.
   Lamps are metres to starboard, up and forward. An engine has a white light up the mast, and from 50 metres two (rules 20 to 25). */
export const FLEET = {
  sloop: { long: 7.8, beam: 2.4, word: 'Sailboat', far: 1, torch: 1.3, red: [-0.35, 1.55, 3.9], green: [0.35, 1.55, 3.9], stern: [0, 1.1, -4.7] },
  motor: { long: 10.4, beam: 3.4, word: 'Motorboat', far: 1.2, torch: 1.3, red: [-1.3, 2.35, 1.2], green: [1.3, 2.35, 1.2], stern: [0, 1.25, -5.1], mast: [[0, 4.95, -1.5]] },
  fishing: { long: 17, beam: 5.4, word: 'Fishing boat', big: true, pace: 4, far: 2, torch: 1.8, red: [-1.75, 4.9, 2.2], green: [1.75, 4.9, 2.2], stern: [0, 3.1, -8.4], mast: [[0, 8.6, 1.2]] },
  tug: { long: 28, beam: 10, word: 'Tugboat', big: true, pace: 7, far: 3, torch: 2.4, red: [-3.3, 8.3, 4], green: [3.3, 8.3, 4], stern: [0, 3.6, -13.6], mast: [[0, 14.2, 2.2]] },
  ferry: { long: 38, beam: 10, word: 'Ferry', big: true, pace: 14, far: 4, torch: 2.8, red: [-3.2, 8.2, 9.2], green: [3.2, 8.2, 9.2], stern: [0, 6, -18.4], mast: [[0, 13, 6.2]] },
  coaster: { long: 88, beam: 13.4, word: 'Cargo ship', big: true, far: 6, torch: 4.5, red: [-6.8, 15.7, -30.2], green: [6.8, 15.7, -30.2], stern: [0, 6.7, -43.7], mast: [[0, 16, 36], [0, 23.7, -34]] },
  ship: { long: 180, beam: 28, word: 'Cargo ship', big: true, huge: true, pace: 9, far: 9, torch: 7, red: [-13.8, 30.5, -62], green: [13.8, 30.5, -62], stern: [0, 12.5, -89.5], mast: [[0, 25, 80], [0, 38.9, -66]] },
  tanker: { long: 183, beam: 32, word: 'Tanker', big: true, huge: true, pace: 8, far: 9, torch: 7, red: [-15.8, 27.5, -61], green: [15.8, 27.5, -61], stern: [0, 11, -91], mast: [[0, 21, 82], [0, 35, -65]] },
  liner: { long: 240, beam: 32, word: 'Passenger ship', big: true, huge: true, pace: 11, far: 9, torch: 7, red: [-16.8, 31, 72], green: [16.8, 31, 72], stern: [0, 17, -118.5], mast: [[0, 46, 58], [0, 57, -20]] },
}
export const kindOf = (kind) => FLEET[kind] ?? null
export const isBig = (kind) => !!FLEET[kind]?.big
export const isHuge = (kind) => !!FLEET[kind]?.huge
