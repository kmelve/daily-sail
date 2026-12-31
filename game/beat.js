// The beat of the screen: how often it takes a new picture. Phones differ, 60, 90 or 120 times a second, and one that saves power asks
// for only 30. That isn't slowness, so it never counts against a 3D view. No page code in here.
const middle = (list) => list.slice().sort((a, b) => a - b)[list.length >> 1]
/** most: pictures a second that are enough. ms: from one beat to the next.
    Always a whole number of beats, so that every picture stands equally long: 60 of a 120 screen's, and 45 of a 90 screen's. */
export const every = (most, ms) => ms * Math.max(1, Math.ceil(1000 / most / 1.3 / ms - 0.01))
export function createBeat() {
  let was = 0, rested = false, free = [], ms = 1000 / 60, last = -9e9, rests = 0
  return {
    /** At every beat, before anything is drawn. Is it time for the next picture? */
    tick(now, most) {
      const gap = now - was; was = now
      // Only a beat after one where nothing was drawn says how fast the screen is. The others may have waited for the picture.
      if (rested && gap > 3 && gap < 60) { free.push(gap); rests++; if (free.length > 24) free.shift(); if (free.length > 11) ms = middle(free) }
      const step = every(most, ms), yes = now - last >= step - Math.min(7, ms / 2); rested = !yes; if (yes) last = now
      return yes
    },
    /** How long a picture should stand when most pictures a second are enough. */
    step: (most) => every(most, ms),
    get ms() { return ms },
    /** Beats without a picture since the last time this was asked. */
    rests() { const n = rests; rests = 0; return n },
  }
}
