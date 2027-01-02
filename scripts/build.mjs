// The whole build, here and on Cloudflare: the game's files in dist/, and for a branch that isn't main a preview.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { beside, live, old, preview } from './address.mjs'
import { HEADERS } from './headers.mjs'
const at = (p) => fileURLToPath(new URL('../' + p, import.meta.url))
if (spawnSync(process.execPath, [at('scripts/build-web.mjs')], { cwd: at(''), stdio: 'inherit' }).status) process.exit(1)
const out = at('dist'), headers = { ...HEADERS }
for (const d of ['dist', '.wrangler/deploy']) rmSync(at(d), { recursive: true, force: true })   // older builds left a settings file there
cpSync(at('web'), out, { recursive: true })
// The race's live line, named in full: older Safaris don't count it as 'self'. And at the second address, a look whether the first one answers (app/move.js).
const lines = preview ? `wss://*.${beside} https://*.${beside}` : [live, old].map((o) => o.replace('https', 'wss')).join(' ') + ' ' + live
headers['content-security-policy'] = headers['content-security-policy'].replace("connect-src 'self'", `connect-src 'self' ${lines}`)
if (preview) {
  // None of it may take the place of a file the game itself has: the page would open and stay empty.
  const both = readdirSync(at('bench')).filter((f) => f !== 'try-weather.js' && existsSync(at('web/' + f)))
  if (both.length) throw new Error(`bench/ and the game both have ${both.join(', ')}. Give the bench's file another name.`)
  // The test bench shows the app in frames of any size, so a preview may be framed by itself, and by its own other addresses (bench/two.html).
  cpSync(at('bench'), out, { recursive: true })
  // /listen connects to this preview with the official MCP client, in the browser. esbuild comes with tsx.
  createRequire(realpathSync(at('node_modules/tsx/package.json')))('esbuild').buildSync({ entryPoints: [at('bench/listen.js')], outfile: out + '/listen.js', bundle: true, format: 'esm', platform: 'browser', minify: true, allowOverwrite: true, logLevel: 'error' })
  headers['content-security-policy'] = headers['content-security-policy'].replace("frame-ancestors 'none'", `frame-ancestors 'self' https://*.${beside}`).replace("default-src 'self'", `default-src 'self'; frame-src 'self' https://*.${beside}`)
}
writeFileSync(out + '/_headers', '/*\n' + Object.entries(headers).map(([k, v]) => `  ${k}: ${v}\n`).join('')
  // Only the first page of the app's own address may be found by a search engine. The second address, previews and links to a crew or a race may not.
  + (preview ? '' : `${live}/\n  ! x-robots-tag\n`))
console.log('Built', preview ? 'a preview, with the test bench' : 'the app')
