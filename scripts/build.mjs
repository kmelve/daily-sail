// The whole build, here and on Cloudflare: the game's files in dist/, and for a branch that isn't main a preview.
import { spawnSync } from 'node:child_process'
import { cpSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { HEADERS } from './headers.mjs'
const at = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), branch = process.env.WORKERS_CI_BRANCH, preview = branch ? branch !== 'main' : process.env.PREVIEW === 'yes'
if (spawnSync(process.execPath, [at('scripts/build-web.mjs')], { cwd: at(''), stdio: 'inherit' }).status) process.exit(1)
const out = at('dist'), headers = { ...HEADERS }
for (const d of ['dist', '.wrangler/deploy']) rmSync(at(d), { recursive: true, force: true })   // older builds left a settings file there
cpSync(at('web'), out, { recursive: true })
const live = /"APP_ORIGIN": "https:\/\/([^"]+)"/.exec(readFileSync(at('wrangler.jsonc'), 'utf8'))[1], own = live.slice(live.indexOf('.') + 1)
// The race's live line, named in full: older Safaris don't count it as 'self'.
headers['content-security-policy'] = headers['content-security-policy'].replace("connect-src 'self'", `connect-src 'self' wss://${preview ? '*.' + own : live}`)
if (preview) {
  // The test bench shows the app in frames of any size, so a preview may be framed by itself, and by its own other addresses (bench/two.html).
  cpSync(at('bench'), out, { recursive: true })
  // /listen connects to this preview with the official MCP client, in the browser. esbuild comes with tsx.
  createRequire(realpathSync(at('node_modules/tsx/package.json')))('esbuild').buildSync({ entryPoints: [at('bench/listen.js')], outfile: out + '/listen.js', bundle: true, format: 'esm', platform: 'browser', minify: true, allowOverwrite: true, logLevel: 'error' })
  headers['content-security-policy'] = headers['content-security-policy'].replace("frame-ancestors 'none'", `frame-ancestors 'self' https://*.${own}`).replace("default-src 'self'", `default-src 'self'; frame-src 'self' https://*.${own}`)
}
writeFileSync(out + '/_headers', '/*\n' + Object.entries(headers).map(([k, v]) => `  ${k}: ${v}\n`).join(''))
console.log('Built', preview ? 'a preview, with the test bench' : 'the app')
