// The whole build, here and on Vercel: the game's files, and the server that eve makes, as one plain site in .vercel/output.
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HEADERS } from './headers.mjs'
const at = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), run = (args, env = {}) => { const r = spawnSync(process.execPath, args, { cwd: at(''), stdio: 'inherit', env: { ...process.env, ...env } }); if (r.status) process.exit(r.status ?? 1) }
const preview = process.env.VERCEL_ENV === 'preview', out = at('.vercel/output')
rmSync(out, { recursive: true, force: true })
run([at('scripts/build-web.mjs')])
run([at('node_modules/eve/bin/eve.js'), 'build'], { VERCEL: '1' })

// eve's chat and workflow addresses go, so no model can ever be started from outside.
for (const d of ['eve', 'index.func', '.well-known/workflow']) { if (!existsSync(`${out}/functions/${d}`)) throw new Error('Not there: ' + d); rmSync(`${out}/functions/${d}`, { recursive: true }) }
const made = JSON.parse(readFileSync(out + '/config.json')), ours = /^\/(api\/|oauth\/|mcp$|\.well-known\/oauth-)/
const paths = made.routes.filter((r) => r.src && ours.test(r.dest ?? ''))
if (paths.length !== 16) throw new Error('Expected 16 addresses on the server, found ' + paths.length)
// The timer for the daily reminder. Its function takes calls from Vercel's scheduler and nobody else, and has no address here.
const timers = Object.values(made.schedules ?? {}), private_ = JSON.parse(readFileSync(`${out}/functions/${timers[0]?.function}.func/.vc-config.json`))
if (timers.length !== 1 || private_.experimentalTriggers?.length !== 1 || private_.experimentalTriggers[0].type !== 'schedule/v1beta') throw new Error('The timer is not private')
const headers = { ...HEADERS }
// A preview also holds the test bench, which shows the app in frames of any size.
if (preview) headers['content-security-policy'] = headers['content-security-policy'].replace("frame-ancestors 'none'", "frame-ancestors 'self'")
rmSync(out + '/static', { recursive: true, force: true }); cpSync(at('web'), out + '/static', { recursive: true })
if (preview) for (const f of readdirSync(at('bench'))) cpSync(at('bench/' + f), `${out}/static/${f}`)
for (const f of ['nitro.json', 'diagnostics']) rmSync(`${out}/${f}`, { recursive: true, force: true })
writeFileSync(out + '/config.json', JSON.stringify({ version: 3, schedules: made.schedules, routes: [
  { src: '^/(?:sw\\.js|manifest\\.webmanifest)?$', headers: { 'cache-control': 'no-cache' }, continue: true },
  { src: '^/(?!(?:api|oauth|mcp|\\.well-known)(?:/|$)).*$', headers, continue: true },
  { src: '^/__server(?:/.*)?$', status: 404 }, { handle: 'filesystem' }, ...paths,
] }))
console.log('Built', preview ? 'a preview, with the test bench' : 'the app', 'with', paths.length, 'server addresses')
