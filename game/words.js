// The sailing words, each with one plain line. Wherever one stands in a step or a tip on the water, a tap on it says what it means.
// Checked against the ASA 101 study notes, and in our own words.
const WORDS = [
  ['Close-hauled', /close-hauled/, 'Sailing as close to the wind as you can, about 45° off it, with the sail pulled in tight.'],
  ['Close reach', /close reach/, 'Sailing with the wind from a little ahead of your side.'],
  ['Beam reach', /beam reach/, 'Sailing with the wind straight onto your side.'],
  ['Broad reach', /broad reach/, 'Sailing with the wind from behind your side, and the sail well out.'],
  ['Reach', /(?<=\ba |\band |\. |^)reach(?= to|,)/, 'Sailing with the wind from the side.'],
  ['Run', /(?<=\ba )run\b/, 'Sailing with the wind almost straight behind you, and the sail right out.'],
  ['Head up', /head(?:ing)? up\b/, 'Turn towards the wind. The tiller goes towards the boom.'],
  ['Bear away', /bear(?:ing)? away/, 'Turn away from the wind. The tiller goes away from the boom.'],
  ['Haul in', /haul(?:ing)? (?:the (?:main|jib )?sheet |the jib )?in\b/, 'Pull the sheet, so the sail comes closer to the middle of the boat.'],
  ['Let out', /let(?:ting)? (?:the (?:main|jib )?sheet |the (?:main|jib|sail) |it )?(?:right |well )?out\b/, 'Give the sheet slack, so the sail swings out.'],
  ['Ease', /ease\b/, 'Let the sheet out a little.'],
  ['Mainsheet', /mainsheet/, 'The rope that lets the mainsail out and pulls it in.'],
  ['Jib sheet', /jib sheet/, 'The rope that lets the jib out and pulls it in.'],
  ['Sheet', /sheet/, 'The rope that lets a sail out and pulls it in. It’s a rope, not the sail.'],
  ['Mainsail', /mainsail|(?<=\bthe )main\b/, 'The big sail behind the mast. Its bottom edge is on the boom.'],
  ['Jib', /jib\b/, 'The smaller sail in front of the mast.'],
  ['Boom', /boom/, 'The pole along the bottom of the mainsail. It swings across when the wind changes sides.'],
  ['Tiller to leeward', /tiller to leeward/, 'The tiller pushed to the side away from the wind, where the boom is.'],
  ['Tiller', /tiller/, 'The stick you steer with. Push it right and the bow goes left.'],
  ['Rudder', /rudder/, 'The blade under the stern that turns the boat. The tiller moves it.'],
  ['Bow line', /bow line/, 'The rope that ties the front of the boat to the dock.'],
  ['Spring line', /spring line/, 'A rope along the boat to the dock. It stops her from moving ahead or back.'],
  ['Bow', /bow\b/, 'The front of the boat.'],
  ['Stern', /stern\b/, 'The back of the boat.'],
  ['In irons', /in irons/, 'Stopped with the bow pointing at the wind, so neither the sail nor the rudder works.'],
  ['Port tack', /port tack/, 'Sailing with the wind from the left, and the boom on the right.'],
  ['Starboard tack', /starboard tack/, 'Sailing with the wind from the right, and the boom on the left.'],
  ['The other tack', /other tack/, 'With the wind on your other side. You get there by turning the bow through the wind.'],
  ['Same tack', /same tack/, 'Both boats have the wind on the same side.'],
  ['Tack', /tack\b/, 'Turn the bow through the wind, so the sail swaps sides.'],
  ['Jibe', /jibe/, 'Turn the stern through the wind, so the sail swaps sides. The boom crosses fast.'],
  ['Windward boat', /windward boat/, 'The one nearer to where the wind comes from.'],
  ['Leeward', /leeward/, 'The side away from the wind.'],
  ['Upwind', /upwind/, 'Towards where the wind comes from.'],
  ['Downwind', /downwind/, 'The way the wind blows.'],
  ['Upstream', /upstream/, 'Towards where the current comes from.'],
  ['In the groove', /groove/, 'As close to the wind as the sail stays quiet, and no closer.'],
  ['Trimmed', /trim(?:med)?\b/, 'A sail set right for the wind: not so loose that it flutters, and not too tight.'],
  ['Heel', /heel\b/, 'How far the boat leans over.'],
  ['Reef', /reef\b/, 'Make the mainsail smaller when the wind is strong.'],
  ['Puff', /puff\b/, 'A short, stronger bit of wind.'],
  ['Mooring', /mooring/, 'A buoy that stays put, to tie the boat to.'],
  ['Fenders', /fenders/, 'Soft bumpers that hang between the boat and the dock.'],
  ['Knots', /(?<=\d )knots?\b/, 'Nautical miles an hour. One knot is a bit more than one mile an hour.'],
]
const ANY = new RegExp(WORDS.map(([, re]) => `(\\b(?:${re.source}))`).join('|'), 'gi')
export const MEANS = new Map(WORDS.map(([name, , means]) => [name, means]))

/** A line in pieces: plain text, and {text, name} for each word to look up, the first time it comes. */
export function pieces(line) {
  const out = [], had = new Set(); let at = 0
  for (const m of line.matchAll(ANY)) {
    const name = WORDS[m.slice(1).findIndex((g) => g !== undefined)][0]
    if (had.has(name)) continue
    had.add(name); if (m.index > at) out.push(line.slice(at, m.index)); out.push({ text: m[0], name }); at = m.index + m[0].length
  }
  if (at < line.length) out.push(line.slice(at))
  return out
}
/** A word you can tap keeps the full stop or comma after it, so that none of them ever starts a line: it goes along as the word's tail. */
export const glued = (list) => list.flatMap((p, i) => {
  if (typeof p !== 'string') { const tail = /^[.,:;!?”’)]+/.exec(typeof list[i + 1] === 'string' ? list[i + 1] : '')?.[0]; return [tail ? { ...p, tail } : p] }
  const rest = i && typeof list[i - 1] !== 'string' ? p.replace(/^[.,:;!?”’)]+/, '') : p; return rest ? [rest] : []
})
