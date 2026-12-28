// Runs the built app on this computer: the files in web/, and everything else from eve. With BENCH=1 the test bench too.
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HEADERS } from './headers.mjs'
const at = (p) => fileURLToPath(new URL(p, import.meta.url)), web = at('../web/'), bench = process.env.BENCH ? at('../bench/') : null, port = +(process.env.PORT ?? 3000), eve = +(process.env.EVE_PORT ?? 3100)
if (bench) HEADERS['content-security-policy'] = HEADERS['content-security-policy'].replace("frame-ancestors 'none'", "frame-ancestors 'self'")
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.md': 'text/plain' }
http.createServer(async (q, a) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname)
  if (/^\/(api|oauth|mcp|\.well-known)(\/|$)/.test(path)) {
    const up = http.request({ host: "127.0.0.1", port: eve, path: q.url, method: q.method, headers: q.headers }, (r) => { a.writeHead(r.statusCode, r.headers); r.pipe(a) })
    up.on('error', () => { a.writeHead(502); a.end('eve isn’t running') }); q.pipe(up); return
  }
  try {
    const find = async (from) => { const file = normalize(join(from, path === '/' ? 'index.html' : path)); if (!file.startsWith(from)) throw 0; return readFile(file) }
    const data = await find(web).catch((e) => { if (bench) return find(bench); throw e })
    a.writeHead(200, { ...HEADERS, 'content-type': TYPE[extname(path) || '.html'] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); a.end(data)
  } catch { a.writeHead(404); a.end('Not found') }
}).listen(port, () => console.log(`http://localhost:${port}`))
