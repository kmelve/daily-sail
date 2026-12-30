// The whole build, here and on Cloudflare: the game's files in dist/, and for a branch that isn't main a locked preview.
import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { HEADERS } from './headers.mjs'
const at = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), branch = process.env.WORKERS_CI_BRANCH, preview = branch ? branch !== 'main' : process.env.PREVIEW === 'yes'
if (spawnSync(process.execPath, [at('scripts/build-web.mjs')], { cwd: at(''), stdio: 'inherit' }).status) process.exit(1)
const out = at('dist'), headers = { ...HEADERS }
for (const d of ['dist', '.wrangler/deploy']) rmSync(at(d), { recursive: true, force: true })
cpSync(at('web'), out, { recursive: true })
if (preview) {
  // The test bench shows the app in frames of any size, so a preview may be framed by itself.
  cpSync(at('bench'), out, { recursive: true }); headers['content-security-policy'] = headers['content-security-policy'].replace("frame-ancestors 'none'", "frame-ancestors 'self'")
  // Every address goes past the lock first (server/lib/preview.ts). Its key is the commit's own number, so no secret is needed.
  const key = process.env.WORKERS_CI_COMMIT_SHA ?? spawnSync('git', ['rev-parse', 'HEAD'], { cwd: at(''), encoding: 'utf8' }).stdout.trim(); if (!/^[0-9a-f]{40}$/.test(key)) throw new Error('No commit to make the preview’s key from')
  const config = JSON.parse(readFileSync(at('wrangler.jsonc'), 'utf8').replace(/^\s*\/\/.*$/gm, ''))
  delete config.$schema; config.main = '../../server/worker.ts'; config.assets = { ...config.assets, directory: '../../dist', run_worker_first: true }; config.previews.vars.PREVIEW_KEY = key
  mkdirSync(at('.wrangler/deploy'), { recursive: true }); writeFileSync(at('.wrangler/deploy/wrangler.json'), JSON.stringify(config, null, 2)); writeFileSync(at('.wrangler/deploy/config.json'), '{ "configPath": "wrangler.json" }')
}
writeFileSync(out + '/_headers', '/*\n' + Object.entries(headers).map(([k, v]) => `  ${k}: ${v}\n`).join(''))
console.log('Built', preview ? 'a locked preview, with the test bench' : 'the app')
