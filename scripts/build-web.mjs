// Turns the game in game/ into the app in web/: same files, plus the app's own head, crew code and service worker.
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), src = join(root, 'app'), out = join(root, 'web')
const site = join(root, 'game'), icons = join(root, 'icon')
rmSync(out, { recursive: true, force: true }); mkdirSync(out)
cpSync(site, out, { recursive: true })
cpSync(join(src, 'fonts'), join(out, 'fonts'), { recursive: true })
for (const f of ['port.js', 'remind.js']) cpSync(join(src, f), join(out, f))
cpSync(join(icons, 'icon-512.png'), join(out, 'icon-512.png'))
cpSync(join(root, 'shore'), join(out, 'shore'), { recursive: true })   // the world's shoreline: a phone fetches the piece it needs

const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error('Not found once: ' + from.slice(0, 80)); return text.replace(from, () => to) }
let html = readFileSync(join(out, 'index.html'), 'utf8')
html = html.replace(/<meta name="claude:search"[^>]*>\n/, '').replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n/, '')
html = swap(html, '<link rel="stylesheet" href="style.css">', `<meta name="description" content="A daily sailing game for two.">
<meta name="robots" content="noindex, nofollow">
<link rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Daily sail">
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="app.css">`)
html = swap(html, '      <div class="row share"><claude-share></claude-share></div>\n', '')
html = swap(html, 'Realistic uses AccuWeather’s hourly wind for Richmond, or wind you enter yourself.', 'Realistic uses the National Weather Service’s hourly wind for Richmond, or wind you enter yourself.')
// Signing in has a screen of its own, opened from a line on the page, or from the first screen.
html = swap(html, '<dialog id="book"', `<dialog id="crewBox" tabindex="-1" aria-labelledby="crewTitle">
  <header><strong id="crewTitle"></strong><button id="crewClose" type="button" data-press="Escape">Close</button></header>
  <form id="crew" hidden>
    <p>Enter your code to race each other and keep the streak together. It works once, and this phone stays signed in.</p>
    <label for="crewCode">Code</label>
    <div class="row"><input id="crewCode" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="40"><button id="crewGo" class="main">Join</button></div>
    <p id="crewSay" role="alert"></p>
  </form>
  <div id="install" hidden>
    <p>Tap Share, then <strong>Add to Home Screen</strong>, and open Daily sail from there. If you don’t see Share, it’s under the three dots beside the address. The app fills the screen and sails with no signal. Enter your code there, not here, because it works once.</p>
    <button id="crewHere" type="button" class="link">I want to use it in this browser</button>
  </div>
  <div id="crewIs" hidden>
    <p id="crewWho"></p>
    <p>To add another phone, or to let Claude read your stats and scores, make a code.</p>
    <div class="row"><button id="crewMore" type="button">Make a code</button><button id="crewLeave" type="button" class="link">Sign out of this phone</button></div>
    <div id="crewNew" role="status"></div>
  </div>
</dialog>
<dialog id="book"`)
html = swap(html, '  <section id="rest">\n', `  <section id="rest">
    <button id="crewOpen" type="button" data-press="s"></button>
`)
// The daily reminder needs the app's server, so the page in Claude doesn't have it.
html = swap(html, '    <details id="log">\n', `    <details id="remind">
      <summary data-press="t">Daily reminder <small id="remindIs"></small></summary>
      <p id="remindWhy"></p>
      <div id="remindSet" class="row"><label for="remindHour">Every day at</label><select id="remindHour"></select><button id="remindOn" type="button" class="main">Turn it on</button><button id="remindTest" type="button">Send a test</button><button id="remindOff" type="button" class="link">Turn it off</button></div>
      <p id="remindSay" role="status"></p>
    </details>
    <details id="log">
`)
html = swap(html, '      </fieldset>\n    </div>\n    <div id="ready" hidden>', '      </fieldset>\n      <button id="crewFirst" type="button" class="link">I have a code</button>\n    </div>\n    <div id="ready" hidden>')
const made = new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
html = swap(html, '<footer>\n', `<footer>
  <p id="version">Version from ${made}. <button id="upNow" type="button" class="link">Check for a newer one</button> <span id="upSay" role="status"></span></p>
`)
html = swap(html, '<script type="module" src="app.js"></script>', '<script type="module" src="port.js"></script>\n<script type="module" src="app.js"></script>\n<script type="module" src="remind.js"></script>')
writeFileSync(join(out, 'index.html'), html)

const face = (family, weight, style, file) => `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:swap;src:url(${file}.woff2) format("woff2")}`
writeFileSync(join(out, 'fonts/fonts.css'), [
  face('Barlow', 400, 'normal', 'barlow-latin-400-normal'), face('Barlow', 400, 'italic', 'barlow-latin-400-italic'), face('Barlow', 500, 'normal', 'barlow-latin-500-normal'), face('Barlow', 600, 'normal', 'barlow-latin-600-normal'),
  face('Barlow Semi Condensed', 600, 'normal', 'barlow-semi-condensed-latin-600-normal'), face('Barlow Semi Condensed', 700, 'normal', 'barlow-semi-condensed-latin-700-normal'),
].join('\n') + '\n')
writeFileSync(join(out, 'app.css'), `/* Only in the app: the crew code, the reminder and the version. */
#crew{display:grid;gap:10px;max-width:460px}#crew .row{flex-wrap:nowrap}#crew label{font-weight:600}
#crew input{flex:1;font:600 18px/1 ui-monospace,Menlo,monospace;letter-spacing:.05em;text-transform:uppercase;padding:12px;border-radius:8px;border:1.5px solid var(--landsoft);background:var(--panel);color:var(--ink)}
#crewSay:empty{display:none}#crewSay{font-weight:600;color:var(--wind)}
#install{display:grid;gap:10px;max-width:460px;justify-items:start}#install[hidden]{display:none}#crewNew:empty{display:none}#crewNew{display:grid;gap:8px;max-width:460px;overflow-wrap:anywhere}#crewNew strong{font:600 26px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.06em}
#version button{font:inherit;color:inherit;min-height:44px;padding:0;border:0;margin:0}#upSay:not(:empty){display:block;margin-bottom:8px}
#crewIs{display:grid;gap:10px;max-width:460px}#crewIs[hidden],#crew[hidden]{display:none}#crewFirst{justify-self:start}
#remindSet{align-items:center}#remindSet[hidden]{display:none}#remindSay:empty{display:none}#remindSay{font-weight:600}
`)
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify({
  id: '/', name: 'Daily sail', short_name: 'Daily sail', description: 'A daily sailing game for two.', start_url: '/', scope: '/', display: 'standalone', orientation: 'any', background_color: '#0f3a58', theme_color: '#0f3a58',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}, null, 2))
writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n')

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk(out).map((p) => relative(out, p)).filter((f) => !/(\.md|\.txt)$|^shore/.test(f)).sort()
const hash = createHash('sha256'); for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
const version = 'daily-sail-' + hash.digest('hex').slice(0, 12)
writeFileSync(join(out, 'sw.js'), readFileSync(join(src, 'sw.js'), 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(Object.fromEntries(files.map((f) => [f === 'index.html' ? '/' : '/' + f, createHash('sha256').update(readFileSync(join(out, f))).digest('hex').slice(0, 12)])))))
console.log(version, files.length, 'files,', Math.round(files.reduce((n, f) => n + statSync(join(out, f)).size, 0) / 1024), 'KB')
