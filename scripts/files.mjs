// Sends the game's files from web/ and nothing else, for the walk through every screen (tools/walk.mjs). With BENCH=1 the test bench too.
import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HEADERS } from './headers.mjs'
const at = (p) => fileURLToPath(new URL(p, import.meta.url)), web = at('../web/'), bench = process.env.BENCH ? at('../bench/') : null, port = +(process.env.PORT ?? 3000)
if (bench) HEADERS['content-security-policy'] = HEADERS['content-security-policy'].replace("frame-ancestors 'none'", "frame-ancestors 'self'")
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.md': 'text/plain' }
http.createServer(async (q, a) => {
  const path = decodeURIComponent(new URL(q.url, 'http://x').pathname)
  if (/^\/(api|oauth|mcp|\.well-known)(\/|$)/.test(path)) { a.writeHead(502); a.end('Only the files here. The whole app: pnpm local'); return }
  try {
    const find = async (from) => { const file = normalize(join(from, path === '/' ? 'index.html' : /^\/(race|crew)$/.test(path) ? path + '.html' : path)); if (!file.startsWith(from)) throw 0; return readFile(file) }
    const data = await find(web).catch((e) => { if (bench) return find(bench); throw e })
    // The bench plays the old address as well (bench/states.js), and like a preview it may: app/bring.js.
    const page = bench && /^<!doctype html/i.test(data.subarray(0, 20)) ? String(data).replace(/(<meta name="address"[^>]* data-sends=")[^"]*/, '$1test') : data
    a.writeHead(200, { ...HEADERS, 'content-type': TYPE[extname(path) || '.html'] ?? 'application/octet-stream', 'cache-control': 'no-cache' }); a.end(page)
  } catch { a.writeHead(404); a.end('Not found') }
}).listen(port, () => console.log(`http://localhost:${port}`))
