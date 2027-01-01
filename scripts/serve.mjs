// Runs the whole app on this computer in Cloudflare's own engine, with a database that is thrown away afterwards. For the
// tests that need the real server (test/live.test.ts, tools/phones.mjs). To play on it yourself: pnpm local.
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
// Left to itself wrangler plays the address in "routes", and rewrites where every call says it comes from to match. Then the server
// takes our own page for a stranger's and refuses to sign anybody in. So it's told to stay at localhost (pnpm local too).
export function serve(port, vars = {}) {
  const at = `http://localhost:${port}`, all = Object.entries({ APP_ORIGIN: at, ...vars }).flatMap(([k, v]) => ['--var', `${k}:${v}`])
  const p = spawn(process.execPath, [fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url)), 'dev', '-c', 'wrangler.jsonc', '--port', port, '--inspector-port', port + 1, '--persist-to', mkdtempSync(join(tmpdir(), 'sail-')), '--test-scheduled', '--infer-origin-from-routes=false', ...all],
    { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true', CI: '1' }, detached: true })
  let said = ''; for (const o of [p.stdout, p.stderr]) o.on('data', (d) => { said += d })
  return { at, said: () => said, stop() { try { process.kill(-p.pid) } catch { /* gone already */ } } }
}
