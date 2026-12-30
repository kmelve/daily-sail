// What Vercel builds now: one page that says where the app went, and the function that sends the logs over (api/carry.js).
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const at = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), out = at('moved/out')
rmSync(out, { recursive: true, force: true }); mkdirSync(out)
for (const f of ['index.html', 'moved.css', 'moved.js', 'sw.js']) cpSync(at('moved/' + f), `${out}/${f}`)
cpSync(at('app/bring.js'), out + '/bring.js'); cpSync(at('icon/icon-512.png'), out + '/icon-512.png'); cpSync(at('app/fonts'), out + '/fonts', { recursive: true })
const face = (family, weight, file) => `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(${file}.woff2) format("woff2")}\n`
writeFileSync(out + '/fonts/fonts.css', face('Barlow', 400, 'barlow-latin-400-normal') + face('Barlow', 600, 'barlow-latin-600-normal') + face('Barlow Semi Condensed', 700, 'barlow-semi-condensed-latin-700-normal'))
