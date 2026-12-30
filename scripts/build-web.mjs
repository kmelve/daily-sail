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
for (const f of ['bring.js', 'port.js', 'remind.js']) cpSync(join(src, f), join(out, f))
cpSync(join(icons, 'icon-512.png'), join(out, 'icon-512.png'))
cpSync(join(root, 'shore'), join(out, 'shore'), { recursive: true })   // the world's shoreline: a phone fetches the piece it needs

const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error('Not found once: ' + from.slice(0, 80)); return text.replace(from, () => to) }
let html = readFileSync(join(out, 'index.html'), 'utf8')
html = html.replace(/<meta name="claude:search"[^>]*>\n/, '').replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n/, '')
html = swap(html, '<link rel="stylesheet" href="style.css">', `<meta name="description" content="A daily sailing game, alone or with a crew.">
<meta name="robots" content="noindex, nofollow">
<link rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Daily sail">
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="app.css">`)
html = swap(html, '    <div class="row share"><claude-share></claude-share></div>\n', '')
html = swap(html, 'Realistic uses AccuWeather’s hourly wind for Richmond, or wind you enter yourself.', 'Realistic uses the National Weather Service’s hourly wind for Richmond, or wind you enter yourself.')
// Signing in has a screen of its own, opened from a line on the page, or from the first screen.
html = swap(html, '<dialog id="book"', `<dialog id="crewBox" data-frame="page" tabindex="-1" aria-labelledby="crewTitle">
  <header><strong id="crewTitle"></strong><button id="crewClose" type="button"></button></header>
  <p id="crewBack" hidden></p>
  <div id="install" hidden>
    <p>Tap Share, then <strong>Add to Home Screen</strong>, and open Daily sail from there. If you don’t see Share, it’s under the three dots beside the address. The app fills the screen and sails with no signal.</p>
    <p>Enter your invite there, not here, because it works once.</p>
    <p id="installCode" hidden></p>
    <button id="crewHere" type="button" class="link">I want to use it in this browser</button>
  </div>
  <div id="crewOut" class="two" hidden>
    <p class="lead">A crew shares one log: the same daily course, everyone’s laps and points, and one goal for the week. Everything also works alone, with a log on this phone.</p>
    <div class="rest"><form id="crew">
      <label for="crewCode">Invite or code</label>
      <input id="crewCode" autocomplete="off" autocapitalize="characters" spellcheck="false" required maxlength="40">
      <div id="crewNamed" hidden><label for="crewName">What should the crew call you? One word.</label><input id="crewName" autocomplete="given-name" autocapitalize="words" spellcheck="false" maxlength="16"></div>
      <p id="crewSay" role="alert"></p>
      <div class="row"><button id="crewGo" class="main">Join</button><button id="crewKey" type="button" hidden>Use my passkey</button></div>
    </form>
    <div id="crewStart" hidden><p>Nobody has invited you yet? Start a crew of your own, and invite people when you like.</p><button id="crewMake" type="button">Start a crew</button></div></div>
  </div>
  <div id="crewIs" hidden>
    <p id="crewWho"></p>
    <section><h3>Invite someone</h3><p>An invite lets one person into your crew. They see everyone’s first name, points and laps here.</p><button id="crewInvite" type="button">Make an invite</button><div id="inviteNew" role="status"></div></section>
    <section><h3>Get back in on a new phone</h3><p id="keySay"></p><button id="keyAdd" type="button">Save a passkey</button></section>
    <section><h3>Another phone, or Claude</h3><p>A code signs in another phone as you, or lets Claude read your crew’s stats and scores. Claude can’t change them.</p><button id="crewMore" type="button">Make a code</button><div id="crewNew" role="status"></div></section>
    <details id="crewData"><summary>Your data</summary>
      <p>Kept on the server: the crew’s first names, what each of you logged, the public half of your passkeys, and the address your phone gets reminders at, if they’re on. Only your crew can see the names and the log. No email, no password, no location and nothing about how you use the app.</p>
      <p id="crewIdle">A crew that nobody opens for a year is deleted, after a warning here and two more months.</p>
      <form id="crewRename"><label for="crewNewName">Your name in the crew</label><div class="row"><input id="crewNewName" autocomplete="given-name" autocapitalize="words" spellcheck="false" maxlength="16" required><button>Change</button></div></form>
      <div class="row"><button id="crewCopy" type="button">Save a copy of my log</button><button id="crewLeave" type="button">Sign out of this phone</button><button id="crewForget" type="button">Delete me and my log</button></div>
      <p id="dataSay" role="status"></p>
    </details>
  </div>
</dialog>
<dialog id="book"`)
html = swap(html, '  <section id="rest">\n', `  <section id="rest">
    <button id="crewOpen" type="button"></button>
`)
// The daily reminder needs the app's server, so the page in Claude doesn't have it.
html = swap(html, '<p id="soundWhy" class="small"></p></section>\n', `<p id="soundWhy" class="small"></p></section>
  <section id="remind"><h3>Daily reminder <small id="remindIs"></small></h3>
      <p id="remindWhy"></p>
      <div id="remindSet" class="row"><label for="remindHour">Every day at</label><select id="remindHour"></select><button id="remindOn" type="button" class="main">Turn it on</button><button id="remindTest" type="button">Send a test</button><button id="remindOff" type="button" class="link">Turn it off</button></div>
      <p id="remindSay" role="status"></p>
  </section>
`)
html = swap(html, 'class="link">All lessons</button></div>', 'class="link">All lessons</button><button id="crewFirst" type="button" class="link">I have an invite</button></div>')
const made = new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
html = swap(html, '<footer>\n', `<footer>
  <p id="version">Version from ${made}. <button id="upNow" type="button" class="link">Check for a newer one</button> <span id="upSay" role="status"></span></p>
`)
html = swap(html, '<script type="module" src="app.js"></script>', '<script type="module" src="bring.js"></script>\n<script type="module" src="port.js"></script>\n<script type="module" src="app.js"></script>\n<script type="module" src="remind.js"></script>')
writeFileSync(join(out, 'index.html'), html)

const face = (family, weight, style, file) => `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:swap;src:url(${file}.woff2) format("woff2")}`
writeFileSync(join(out, 'fonts/fonts.css'), [
  face('Barlow', 400, 'normal', 'barlow-latin-400-normal'), face('Barlow', 400, 'italic', 'barlow-latin-400-italic'), face('Barlow', 500, 'normal', 'barlow-latin-500-normal'), face('Barlow', 600, 'normal', 'barlow-latin-600-normal'),
  face('Barlow Semi Condensed', 600, 'normal', 'barlow-semi-condensed-latin-600-normal'), face('Barlow Semi Condensed', 700, 'normal', 'barlow-semi-condensed-latin-700-normal'),
].join('\n') + '\n')
writeFileSync(join(out, 'app.css'), `/* Only in the app: the crew, the reminder and the version. */
#crewBox section,#crew,#crewNamed,#crewStart,#install,#crewIs,#crewRename{display:grid;gap:10px;justify-items:start;align-content:start}#install,#crew,#crewStart,#crewRename{max-width:460px}#crewIs{grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:20px clamp(20px,4vw,56px)}#crewIs>:is(#crewWho,#crewData){grid-column:1/-1;width:100%}#crewIs p{max-width:60ch}#crewBox form,#crewNamed{width:100%}#crewStart{margin-top:18px}#crewData[open]>*+*{margin-top:12px}#crewBox [hidden]{display:none}
#crewBox label{font-weight:600}#crewBox h3{margin:10px 0 0}#crewBox input,#nameIs{width:100%;box-sizing:border-box;font:600 18px/1.2 inherit;font-family:inherit;padding:12px;border-radius:8px;border:1.5px solid var(--landsoft);background:var(--panel);color:var(--ink)}
#crewBox #crewCode{font-family:ui-monospace,Menlo,monospace;letter-spacing:.05em;text-transform:uppercase}#crewRename .row{flex-wrap:nowrap;width:100%}#crewRename input{flex:1;min-width:0}
#crewSay:empty,#dataSay:empty,#crewNew:empty,#inviteNew:empty{display:none}#crewSay{font-weight:600;color:var(--wind)}#dataSay,#crewBack{font-weight:600}
#crewNew,#inviteNew{display:grid;gap:8px;max-width:460px;justify-items:start;overflow-wrap:anywhere}#crewNew strong,#inviteNew strong,#installCode strong{font:600 22px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.05em}
#version button{font:inherit;color:inherit;min-height:44px;padding:0;border:0;margin:0}#upSay:not(:empty){display:block;margin-bottom:8px}
body:not([data-new]) #crewFirst{display:none}
#remindSet{align-items:center}#remindSet[hidden]{display:none}#remindSay:empty{display:none}#remindSay{font-weight:600}
`)
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify({
  id: '/', name: 'Daily sail', short_name: 'Daily sail', description: 'A daily sailing game, alone or with a crew.', start_url: '/', scope: '/', display: 'standalone', orientation: 'any', background_color: '#0f3a58', theme_color: '#0f3a58',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}, null, 2))
writeFileSync(join(out, 'robots.txt'), 'User-agent: *\nDisallow: /\n')

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk(out).map((p) => relative(out, p)).filter((f) => !/(\.md|\.txt)$|^shore/.test(f)).sort()
const hash = createHash('sha256'); for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
const version = 'daily-sail-' + hash.digest('hex').slice(0, 12)
writeFileSync(join(out, 'sw.js'), readFileSync(join(src, 'sw.js'), 'utf8').replace('__VERSION__', version).replace('__FILES__', JSON.stringify(Object.fromEntries(files.map((f) => [f === 'index.html' ? '/' : '/' + f, createHash('sha256').update(readFileSync(join(out, f))).digest('hex').slice(0, 12)])))))
console.log(version, files.length, 'files,', Math.round(files.reduce((n, f) => n + statSync(join(out, f)).size, 0) / 1024), 'KB')
