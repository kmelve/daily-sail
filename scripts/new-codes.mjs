// Makes the first code for each of you. It works once, and only its hash goes to the server. A new first code signs that person out everywhere.
import { createHash, randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
const LETTERS = 'ABCDEFGHJKMNPQRSTVWXYZ23456789' // no letters that look like digits
const code = () => { let s = ''; while (s.length < 16) { const b = randomBytes(1)[0]; if (b < 240) s += LETTERS[b % 30] } return s }
const hash = (c) => createHash('sha256').update(c).digest('hex')
// Writes the codes to the file you name, and prints only the hashes for the server's settings.
const file = process.argv[2]; if (!file) throw new Error('Name a file for the codes.')
const made = ['knut', 'olga'].map((who) => [who, code()])
writeFileSync(file, made.map(([w, c]) => `${w}: ${c.match(/.{4}/g).join('-')}\n`).join(''), { mode: 0o600 })
for (const [w, c] of made) console.log(`CREW_CODE_${w.toUpperCase()}=${hash(c)}`)
