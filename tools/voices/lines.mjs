// What is said on the radio, for make.py: one line each of [voice, words, file], and the accent of each captain.
import { CAPTAINS, DAISY, voiceLines } from '../../game/radio.js'
console.log(JSON.stringify({ lines: voiceLines(), lang: Object.fromEntries(CAPTAINS.map((c) => [c.voice, c.lang])), mine: DAISY }))
