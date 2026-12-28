// Runs the built app on this computer: the files in web/, and everything else from eve.
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HEADERS } from './headers.mjs'
const web = fileURLToPath(new URL('../web/', import.meta.url)), port = +(process.env.PORT ?? 3000), eve = +(process.env.EVE_PORT ?? 3100)
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.md': 'text/plain' }
http.createServer(async (q, a) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname)
  if (/^\/(api|oauth|mcp|\.well-known)(\/|$)/.test(path)) {
    const up = http.request({ host: "127.0.0.1", port: eve, path: q.url, method: q.method, headers: q.headers }, (r) => { a.writeHead(r.statusCode, r.headers); r.pipe(a) })
    up.on('error', () => { a.writeHead(502); a.end('eve isn’t running') }); q.pipe(up); return
  }
  try {
    const file = normalize(join(web, path === '/' ? 'index.html' : path))
    if (!file.startsWith(web)) throw 0
    const data = await readFile(file)
    a.writeHead(200, { ...HEADERS, 'content-type': TYPE[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); a.end(data)
  } catch { a.writeHead(404); a.end('Not found') }
}).listen(port, () => console.log(`http://localhost:${port}`))
