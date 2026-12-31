// Turns the game in game/ into the app in web/: same files, plus the app's own head, crew code and service worker.
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { manifest } from '../app/manifest.mjs'
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), src = join(root, 'app'), out = join(root, 'web')
const site = join(root, 'game'), icons = join(root, 'icon')
rmSync(out, { recursive: true, force: true }); mkdirSync(out)
cpSync(site, out, { recursive: true })
cpSync(join(src, 'fonts'), join(out, 'fonts'), { recursive: true })
for (const f of ['bring.js', 'port.js', 'qr.js', 'remind.js', 'wire.js']) cpSync(join(src, f), join(out, f))
cpSync(join(icons, 'icon-512.png'), join(out, 'icon-512.png'))
cpSync(join(src, 'share.jpg'), join(out, 'share.jpg'))   // what a message shows with a link to the game: tools/blood-picture.mjs drew it
// Other apps want the picture's whole address. A branch has its own (see build.mjs).
const live = /"APP_ORIGIN": "https:\/\/([^"]+)"/.exec(readFileSync(join(root, 'wrangler.jsonc'), 'utf8'))[1], branch = process.env.WORKERS_CI_BRANCH
const home = 'https://' + (branch && branch !== 'main' ? branch.toLowerCase().replace(/[^a-z0-9-]+/g, '-') + '-' : '') + live
cpSync(join(root, 'shore'), join(out, 'shore'), { recursive: true })   // the world's shoreline: a phone fetches the piece it needs

const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error('Not found once: ' + from.slice(0, 80)); return text.replace(from, () => to) }
let html = readFileSync(join(out, 'index.html'), 'utf8')
html = html.replace(/<meta name="claude:search"[^>]*>\n/, '').replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n/, '')
html = swap(html, '<link rel="stylesheet" href="style.css">', `<meta name="description" content="A daily sailing game, alone or with a crew.">
<meta name="robots" content="noindex, nofollow">
<meta property="og:type" content="website">
<meta property="og:title" content="Can you beat this lap?">
<meta property="og:description" content="Daily sail is a small sailing game. A new course every day, no sign-in.">
<meta property="og:image" content="${home}/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Two sailboats side by side in the evening sun, one with white sails and one with blue.">
<meta name="twitter:card" content="summary_large_image">
<link id="manifest" rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Daily sail">
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="app.css">`)
html = swap(html, '    <div class="row share"><claude-share></claude-share></div>\n', '')
html = swap(html, 'Realistic uses AccuWeather’s hourly wind for Richmond, or wind you enter yourself.', 'Realistic uses the National Weather Service’s hourly wind for Richmond, or wind you enter yourself.')
// You and your crew: one button on the first screen opens one screen, and that shows one thing at a time. An invite says whose it is
// before you join, a crew you're new in offers to save your place, and everything else waits for when you come back.
html = swap(html, '<dialog id="book"', `<dialog id="crewBox" data-frame="page" tabindex="-1" aria-labelledby="crewTitle">
  <header><strong id="crewTitle"></strong><button id="crewClose" type="button"></button></header>
  <p id="crewBack" hidden></p>
  <div id="install" hidden>
    <p id="installWhy"></p>
    <ol><li>Tap <strong>Share</strong>. If you don’t see it, it’s under the three dots beside the address.</li><li>Tap <strong>Add to Home Screen</strong>.</li><li>Open Daily sail from there.</li></ol>
    <p id="installCode" hidden></p>
    <button id="crewHere" type="button" class="link">Use this browser instead</button>
  </div>
  <div id="crewOut" class="two" hidden>
    <div class="lead">
      <p id="outWhy">A crew shares one log: the same daily course, everyone’s laps and points, and one goal for the week. You can sail without one.</p>
      <section id="crewStart"><h3>Start a crew</h3><p>Make your own, and invite people when you like. All it takes is a first name.</p><button id="crewNew" type="button" class="main">Start a crew</button></section>
      <section><h3>Join someone’s crew</h3><p>Someone in it sends you a link, or shows you a square to scan. Open that on this phone.</p>
        <details id="crewLetters"><summary>Got letters instead?</summary>
          <form id="crew"><label for="crewCode">The letters they gave you</label><div class="row"><input id="crewCode" autocomplete="off" autocapitalize="characters" enterkeyhint="go" spellcheck="false" required maxlength="80"><button id="crewGo">Next</button></div></form>
        </details><p id="crewSay" role="alert"></p>
      </section>
    </div>
    <div class="rest">
      <section id="crewAgain"><h3>Been in a crew before?</h3><p>Your passkey brings back your name, your crew and your log.</p><button id="crewKey" type="button">Use my passkey</button><p id="keyNo" role="alert"></p></section>
      <section id="crewAlone"><h3>Just you for now?</h3><p>Your name and your log stay on this phone.</p>
        <form id="crewMe"><label for="crewMyName">Your first name</label><div class="row"><input id="crewMyName" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" spellcheck="false" maxlength="16"><button>Save</button></div><p id="crewMeSay" role="status"></p></form>
      </section>
    </div>
  </div>
  <form id="crewMake" hidden>
    <p id="makeWhy"></p>
    <label for="makeName">Your first name</label><input id="makeName" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" spellcheck="false" maxlength="16">
    <p id="makeKey"></p>
    <p id="startSay" role="alert"></p>
    <div class="row"><button id="makeGo" class="main">Start my crew</button><button id="makeBare" type="button" hidden>Start without it</button></div>
    <div id="makeOld"><p id="oldWhy"></p><button id="makeNot" type="button" class="link">Go to the crew I have</button></div>
  </form>
  <form id="crewAsk" hidden>
    <p id="askWhy" role="status"></p>
    <div id="askNamed"><label for="askName">Your first name</label><input id="askName" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" spellcheck="false" maxlength="16"></div>
    <p id="askSay" role="alert"></p>
    <div class="row"><button id="askGo" class="main"></button><button id="askNot" type="button" class="link">Other ways in</button></div>
  </form>
  <div id="crewIn" hidden>
    <p id="inWho"></p>
    <div id="inKey"><p>One more thing, so you never lose your place: save it with your face, your finger or your screen lock. Then you get back in on any phone of yours.</p><p id="inSay" role="alert"></p></div>
    <div class="row"><button id="inSave" type="button" class="main">Save my place</button><button id="inMore" type="button" class="main">Invite someone</button><button id="inGo" type="button">Start sailing</button></div>
  </div>
  <div id="crewIs" hidden>
    <section><h3>Your crew</h3><ul id="crewAll"></ul><p>An invite lets one person in. They see everyone’s first name, points and laps here.</p><button id="crewInvite" type="button" class="main">Invite someone</button><div id="inviteNew" role="status"></div>
      <div id="crewOther"><p>Is your crew another one? This one has only you in it. What you’ve sailed here comes along.</p><button id="crewBackTo" type="button" class="link">Go to another crew</button></div></section>
    <section><h3>Your profile</h3>
      <form id="crewRename"><label for="crewNewName">Your first name</label><div class="row"><input id="crewNewName" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" spellcheck="false" maxlength="16" required><button>Change</button></div><p id="nameNew" role="status"></p></form>
      <p id="keySay"></p><button id="keyAdd" type="button">Save a passkey</button></section>
    <section><h3>Another phone of yours</h3><p>It shows a square. Scan it with the other phone’s camera, and that phone sails as you too.</p><button id="crewPhone" type="button">Add a phone</button><div id="phoneNew" role="status"></div></section>
    <section><h3>Claude</h3><p>Claude can read your crew’s stats and scores, and can’t change them.</p><button id="crewClaude" type="button">Connect Claude</button><div id="claudeNew" role="status"></div></section>
    <details id="crewData"><summary>Your data</summary>
      <p>Kept on the server: the crew’s first names, what each of you logged, the public half of your passkeys, and the address your phone gets reminders at, if they’re on. Only your crew can see the names and the log. No email, no password, no location and nothing about how you use the app.</p>
      <p id="crewIdle">A crew that nobody opens for a year is deleted, after a warning here and two more months. One with a single person and an empty log goes after a month.</p>
      <div class="row"><button id="crewCopy" type="button">Save a copy of my log</button><button id="crewLeave" type="button">Sign out of this phone</button><button id="crewForget" type="button">Delete me and my log</button></div>
      <p id="dataSay" role="status"></p>
    </details>
  </div>
</dialog>
<dialog id="book"`)
html = swap(html, '  <div id="menu" class="sheet">\n', `  <button id="crewOpen" type="button"><i aria-hidden="true"></i><span></span></button>
  <div id="menu" class="sheet">
`)
// The daily reminder needs the app's server, so the page in Claude doesn't have it.
html = swap(html, '<p id="soundWhy" class="small"></p></section>\n', `<p id="soundWhy" class="small"></p></section>
  <section id="remind"><h3>Daily reminder <small id="remindIs"></small></h3>
      <p id="remindWhy"></p>
      <div id="remindSet" class="row"><label for="remindHour">Every day at</label><select id="remindHour"></select><button id="remindOn" type="button" class="main">Turn it on</button><button id="remindTest" type="button">Send a test</button><button id="remindOff" type="button" class="link">Turn it off</button></div>
      <p id="remindSay" role="status"></p>
  </section>
`)
const made = new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
html = swap(html, '<footer>\n', `<footer>
  <p id="version"${(branch ? branch !== 'main' : process.env.PREVIEW === 'yes') ? ' data-preview' : ''} data-made="${[made, process.env.WORKERS_CI_COMMIT_SHA?.slice(0, 7)].filter(Boolean).join(', ')}">Version from ${made}. <button id="upNow" type="button" class="link">Check for a newer one</button> <span id="upSay" role="status"></span></p>
`)
html = swap(html, '<script type="module" src="app.js"></script>', '<script type="module" src="bring.js"></script>\n<script type="module" src="port.js"></script>\n<script type="module" src="app.js"></script>\n<script type="module" src="remind.js"></script>')
writeFileSync(join(out, 'index.html'), html)

const face = (family, weight, style, file) => `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:swap;src:url(${file}.woff2) format("woff2")}`
writeFileSync(join(out, 'fonts/fonts.css'), [
  face('Barlow', 400, 'normal', 'barlow-latin-400-normal'), face('Barlow', 400, 'italic', 'barlow-latin-400-italic'), face('Barlow', 500, 'normal', 'barlow-latin-500-normal'), face('Barlow', 600, 'normal', 'barlow-latin-600-normal'),
  face('Barlow Semi Condensed', 600, 'normal', 'barlow-semi-condensed-latin-600-normal'), face('Barlow Semi Condensed', 700, 'normal', 'barlow-semi-condensed-latin-700-normal'),
  face('Oranienbaum', 400, 'normal', 'oranienbaum-latin-400-normal'),   // the big words while the sea is blood
].join('\n') + '\n')
writeFileSync(join(out, 'app.css'), `/* Only in the app: the crew, the reminder and the version. */
/* The way in: a name tag over the water, on the first screen only. */
#crewOpen{display:none;position:absolute;z-index:4;inset:calc(10px + var(--st)) calc(12px + var(--sr)) auto auto;align-items:center;gap:8px;min-height:44px;max-width:calc(100% - 24px);padding:4px 14px 4px 6px;border:0;border-radius:22px;background:var(--panel);color:var(--ink);font-weight:600;box-shadow:0 1px 6px #0003}
#stage[data-state=menu] #crewOpen{display:inline-flex}#stage[data-state=menu] #tools{margin-inline:0 auto}   /* the 3D button makes room for it, and so do the words on the map on a phone */
@media(max-width:719px) and (max-aspect-ratio:1/1){#stage[data-state=menu][data-scene=map] #legend[data-at=top]{top:calc(66px + var(--st))}}
@media(max-height:560px) and (min-aspect-ratio:1/1){#stage[data-state=menu][data-scene=map] #legend[data-at=top]{top:62px;right:calc(12px + var(--sr))}}
#crewBox p{overflow-wrap:anywhere}
#crewOpen i{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--navy);color:#fff;font-style:normal}#crewOpen span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#crewBox :is(section,form,#install,#crewIs,#crewIn,#inKey,#askNamed,#inviteNew,#phoneNew,#claudeNew,#makeOld,#crewOther){display:grid;gap:10px;justify-items:start;align-content:start}#crewBox :is(form,#askNamed,#crewLetters){width:100%}#crewBox :is(#install,#crewAsk,#crewMake,#crewIn,section,form){max-width:480px}#crewBox [hidden]{display:none}
#crewOut,#crewOut .rest{gap:26px var(--gap)}#crewBox #crewIs{grid-template-columns:minmax(0,1fr);gap:26px var(--gap)}@media(min-width:720px){#crewBox #crewIs{grid-template:auto auto 1fr auto/repeat(2,minmax(0,1fr))}#crewIs>section:first-child{grid-row:1/4}}#crewData{grid-column:1/-1;width:100%}#crewData p{max-width:60ch}#crewData[open]>*+*{margin-top:12px}
#install ol{margin:0;padding-inline-start:1.3em;display:grid;gap:8px}#install p:first-child,#askWhy,#makeWhy,#inWho{font-size:18px}#crewLetters[open] form{margin-top:4px}#makeOld{border-top:1px solid color-mix(in srgb,var(--soft) 40%,transparent);padding-top:14px;width:100%}#crewMake[data-had] #makeOld{order:-1;border-width:0 0 1px;padding:0 0 18px;margin-bottom:8px}#crewStart,#crewStart+section{margin-top:16px}#crewMake[data-had] #makeWhy{order:-2}
#crewBox label{font-weight:600}#crewBox h3{margin:0}#crewBox input,#nameIs{width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:600;line-height:1.2;padding:12px;border-radius:8px;border:1.5px solid var(--landsoft);background:var(--panel);color:var(--ink)}
#crewBox #crewCode{font-family:ui-monospace,Menlo,monospace;letter-spacing:.05em;text-transform:uppercase}#crewBox form:not(#crewAsk,#crewMake) .row{flex-wrap:nowrap;width:100%}#crewBox form .row input{flex:1;min-width:0}
#crewBox :is(p,div):empty{display:none}#crewBox p:is([role=alert],[role=status]):not(#askWhy),#crewBack{font-weight:600}#crewBox [role=alert]{color:var(--wind)}
#crewAll{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}#crewAll li{padding:6px 12px;border-radius:18px;background:color-mix(in srgb,var(--soft) 18%,transparent);font-weight:600;overflow-wrap:anywhere}
#crewBox strong.code{font:600 22px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.05em}.scan{width:min(240px,100%);height:auto;border-radius:10px;background:#fff;fill:#0b2436}
#version button{font:inherit;color:inherit;min-height:44px;padding:0;border:0;margin:0}#upSay:not(:empty){display:block;margin-bottom:8px}
#remindSet{align-items:center}#remindSet[hidden]{display:none}#remindSay:empty{display:none}#remindSay{font-weight:600}
`)
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(manifest(), null, 2))
writeFileSync(join(out, 'robots.txt'), [
  // Search engines stay out. The ones that draw the little picture beside a link in a message or a post may come in.
  ...['Twitterbot', 'facebookexternalhit', 'LinkedInBot', 'Slackbot-LinkExpanding', 'Discordbot', 'TelegramBot', 'WhatsApp'].map((b) => `User-agent: ${b}`), 'Allow: /', '', 'User-agent: *', 'Disallow: /', '',
].join('\n'))

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk(out).map((p) => relative(out, p)).filter((f) => !/(\.md|\.txt)$|^shore|^share\.jpg/.test(f)).sort()
const hash = createHash('sha256'); for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
const version = 'daily-sail-' + hash.digest('hex').slice(0, 12)
const marks = (which) => JSON.stringify(Object.fromEntries(which.map((f) => [f === 'index.html' ? '/' : '/' + f, createHash('sha256').update(readFileSync(join(out, f))).digest('hex').slice(0, 12)])))
// The view for WebGPU is downloaded by the phones that draw with it, and stays on them from then on.
const later = files.filter((f) => f.startsWith('blood/')), first = files.filter((f) => !later.includes(f))
writeFileSync(join(out, 'sw.js'), readFileSync(join(src, 'sw.js'), 'utf8').replace('__VERSION__', version).replace('__FILES__', marks(first)).replace('__LATER__', marks(later)))
const size = (which) => Math.round(which.reduce((n, f) => n + statSync(join(out, f)).size, 0) / 1024) + ' KB'
console.log(version, first.length, 'files,', size(first), 'and for WebGPU', size(later))
