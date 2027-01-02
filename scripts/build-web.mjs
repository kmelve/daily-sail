// Turns the game in game/ into the app in web/: same files, plus the app's own head, crew code and service worker.
import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { manifest } from '../app/manifest.mjs'
import { home, old, preview, sendsOn } from './address.mjs'
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), src = join(root, 'app'), out = join(root, 'web')
const site = join(root, 'game'), icons = join(root, 'icon')
rmSync(out, { recursive: true, force: true }); mkdirSync(out)
cpSync(site, out, { recursive: true })
cpSync(join(src, 'fonts'), join(out, 'fonts'), { recursive: true })
for (const f of ['agents.js', 'bring.js', 'move.js', 'port.js', 'qr.js', 'remind.js', 'tally.js', 'wire.js']) cpSync(join(src, f), join(out, f))
cpSync(join(icons, 'icon-512.png'), join(out, 'icon-512.png'))
cpSync(join(src, 'share'), join(out, 'share'), { recursive: true })   // what a message shows with a link: tools/blood-picture.mjs drew them
// Other apps want the picture's whole address: `home`. A branch has its own (see address.mjs).
cpSync(join(root, 'shore'), join(out, 'shore'), { recursive: true })   // the world's shoreline: a phone fetches the piece it needs

// What a message shows before anyone opens the link. The apps that ask for it see the path and nothing after the #, so each kind of link
// has a path of its own, and what a lap or an invite holds stays on the phones. Messages plays the video by itself; the others show the picture.
const LINKS = {
  index: { title: 'Learn to sail, a little every day', say: 'A small sailing game with a new course every day. No sign-in.', picture: 'sail', film: true, alt: 'A sailboat with white sails heels in the evening sun, with hills behind it.', url: true },
  race: { title: 'Can you beat this lap?', say: 'Sail the same course, with their boat beside yours. No sign-in.', picture: 'race', film: true, alt: 'Two sailboats side by side in the evening sun, one with white sails and one with blue.' },
  crew: { title: 'You’re invited to a crew', say: 'Sail the same course every day and share one log. Open the link to see whose crew it is.', picture: 'crew', alt: 'Four sailboats with white sails, on their way together over blue water.' },
}
// No og:url on a race or an invite: an app that opens that address in place of the link would lose what's after the #.
const at = (f) => `${home}/share/${f}?v=${createHash('sha256').update(readFileSync(join(src, 'share', f))).digest('hex').slice(0, 8)}`   // a new picture gets a new address, because apps keep the old one
const shows = ({ title, say, picture, film, alt, url }) => [['og:site_name', 'Daily sail'], ['og:type', 'website'], ['og:title', title], ['og:description', say], url && ['og:url', home + '/'],
  ['og:image', at(picture + '.jpg')], ['og:image:type', 'image/jpeg'], ['og:image:width', 1200], ['og:image:height', 630], ['og:image:alt', alt],
  ...film ? [['og:video', at(picture + '.mp4')], ['og:video:secure_url', at(picture + '.mp4')], ['og:video:type', 'video/mp4'], ['og:video:width', 1200], ['og:video:height', 630]] : [],
].filter(Boolean).map(([name, value]) => `<meta property="${name}" content="${value}">`).join('\n') + '\n<meta name="twitter:card" content="summary_large_image">'

const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error('Not found once: ' + from.slice(0, 80)); return text.replace(from, () => to) }
let html = readFileSync(join(out, 'index.html'), 'utf8')
html = html.replace(/<meta name="claude:search"[^>]*>\n/, '').replace(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>\n/, '')
html = swap(html, '<title>Daily sail</title>', '<title>Daily sail: learn to sail, a little every day</title>')
html = swap(html, '<link rel="stylesheet" href="style.css">', `<meta name="description" content="Learn to sail in your browser: 24 short lessons, a new course every day, and today’s real wind. Sail alone or with a crew. No sign-in.">
<link rel="canonical" href="${home}/">
<meta name="address" content="${home}" data-old="${old}" data-sends="${preview ? 'test' : sendsOn}">
${shows(LINKS.index)}
<link id="manifest" rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Daily sail">
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="app.css">`)
html = swap(html, '    <div class="row share"><claude-share></claude-share></div>\n', '')
html = swap(html, 'Realistic uses AccuWeather’s hourly wind for Richmond, or wind you enter yourself. Its tide comes from NOAA’s constants for Richmond, and lands', 'Realistic uses a forecast hour by hour, from the National Weather Service in the US and from Open-Meteo elsewhere, or wind you enter yourself. Within 15 kilometers of a NOAA station, the tide is NOAA’s prediction for that station, and within 8 kilometers the current is too. Everywhere else they come from a model of the sea. Off Richmond your phone works out the tide itself from NOAA’s constants, and it lands')
html = swap(html, 'Its current is an estimate, fitted', 'The current there is an estimate, fitted')
// You and your crew: one button on the first screen opens one screen, and that shows one thing at a time. An invite says whose it is
// before you join, a crew you're new in offers to save your place, and everything else waits for when you come back.
// At the app's second address, one line on the page leads to a screen that takes the phone along to the first (app/move.js).
html = swap(html, '  <p id="fresh" hidden>', '  <p id="moved" hidden><button id="movedGo" type="button" class="link"><b>Daily sail has moved.</b> <span>Take this phone along</span></button></p>\n  <p id="fresh" hidden>')
// How to connect an assistant: one link at the bottom of the page, and a page of its own (app/agents.js).
html = swap(html, '<a id="builtGo" href="#built">How this was built</a>', '<a id="builtGo" href="#built">How this was built</a> <a id="agentsGo" href="#agents">Connect your agent</a>')
html = swap(html, '<dialog id="built"', `<dialog id="agents" data-frame="page" tabindex="-1" aria-labelledby="agentsTitle">
  <header><strong id="agentsTitle">Connect your agent</strong><button id="agentsClose" type="button"></button></header>
  <div class="two">
  <div class="lead">
    <p>The assistant or coding agent you already use can read your crew’s log, look up the wind and tell you what’s new here. It only reads, and can’t change anything.</p>
    <p>Once it’s connected, you can ask it:</p>
    <ul id="agentsAsk"><li>“How is my sailing going this week?”</li><li>“Where’s the better wind tomorrow, Newport, Rhode Island, or Bergen?”</li><li>“What’s new in Daily sail?”</li></ul>
    <div id="agentsCrew"><p>It signs in with your crew. Just you is fine, and takes a first name.</p><button id="agentsStart" type="button">Start or join a crew</button></div>
  </div>
  <div class="rest">
    <section><h3>The address it needs</h3><div id="agentsAt"></div></section>
    <section><h3>Pick your app</h3><div id="agentsList"></div>
      <p>A page from Daily sail then opens and says which app is asking. Say yes with the sign-in or the passkey you have. You can disconnect it again under your crew.</p></section>
  </div>
  </div>
</dialog>
<dialog id="built"`)
html = swap(html, '<dialog id="book"', `<dialog id="moveBox" data-frame="page" tabindex="-1" aria-labelledby="moveTitle">
  <header><strong id="moveTitle">Daily sail has moved</strong><button id="moveClose" type="button"></button></header>
  <p id="moveWhy" role="status"></p>
  <ol id="moveSteps" hidden>
    <li>Open <strong class="home"></strong> in Safari.</li>
    <li>Tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>.</li>
    <li id="moveLetters">Open the new app and tap “Start or join a crew”, then “Got letters instead?”. Type these: <strong id="moveCode" class="code"></strong></li>
    <li id="moveBell">Turn the daily reminder on again there, in Settings.</li>
    <li>Delete this old app.</li>
  </ol>
  <p id="moveSay" role="alert"></p>
  <div class="row"><button id="moveGo" type="button" class="main"></button><button id="moveNot" type="button" class="link">Not now</button></div>
</dialog>
<dialog id="crewBox" data-frame="page" tabindex="-1" aria-labelledby="crewTitle">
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
    <p id="inAgent">Do you use an assistant such as Claude or ChatGPT? It can read this log too. <button id="inAgentGo" type="button" class="link">See how</button></p>
  </div>
  <div id="crewIs" hidden>
    <section><h3>Your crew</h3><ul id="crewAll"></ul><p>An invite lets one person in. They see everyone’s first name, points and laps here.</p><button id="crewInvite" type="button" class="main">Invite someone</button><div id="inviteNew" role="status"></div>
      <div id="crewOther"><p>Is your crew another one? This one has only you in it. What you’ve sailed here comes along.</p><button id="crewBackTo" type="button" class="link">Go to another crew</button></div></section>
    <section><h3>Your profile</h3>
      <form id="crewRename"><label for="crewNewName">Your first name</label><div class="row"><input id="crewNewName" autocomplete="given-name" autocapitalize="words" enterkeyhint="done" spellcheck="false" maxlength="16" required><button>Change</button></div><p id="nameNew" role="status"></p></form>
      <p id="keySay"></p><button id="keyAdd" type="button">Save a passkey</button></section>
    <section><h3>Another phone of yours</h3><p>It shows a square. Scan it with the other phone’s camera, and that phone sails as you too.</p><button id="crewPhone" type="button">Add a phone</button><div id="phoneNew" role="status"></div>
      <p>Lost a phone, or gave one away? Sign it out from here.</p><button id="crewOutAll" type="button">Sign out everywhere else</button></section>
    <section id="apps"><h3>Claude and other apps</h3><p>An app you connect can read your crew’s log and names. Some can also tell you when somebody finishes a sail. None can change anything.</p>
      <ul id="appsAll"></ul><p id="appsSay" role="status"></p><button id="crewClaude" type="button">Connect an app</button><div id="claudeNew" role="status"></div></section>
    <details id="crewData"><summary>Your data</summary>
      <p>Kept on the server: the crew’s first names, what each of you logged, the public half of your passkeys, the address your phone gets reminders at, if they’re on, which apps you connected, and the address an app hears at, if it gave one. Only your crew can see the names and the log. No email, no password and no location. What we count has no names in it.</p>
      <p id="crewIdle">A crew that nobody opens for a year is deleted, after a warning here and two more months. One with a single person and an empty log goes after a week.</p>
      <div class="row"><button id="crewCopy" type="button">Save a copy of my log</button><button id="crewLeave" type="button">Sign out of this phone</button><button id="crewForget" type="button">Delete me and my log</button></div>
      <p id="dataSay" role="status"></p>
    </details>
  </div>
  <div id="crewLost" hidden>
    <div id="lostWhat"><p>This phone stays signed in. Everything else is signed out: your other phones, and any app you connected. Your log and your crew stay as they are.</p>
      <ul>
        <li>Laps that another phone hasn’t sent yet wait on that phone, until you sign in on it again.</li>
        <li>Another phone keeps the copy of the log it has. It gets nothing new.</li>
        <li>Invites and codes you’ve made stop working.</li>
        <li>The passkey you use now stays. Any that were saved after it stop working, in case somebody else did that.</li>
      </ul>
      <p id="lostKey"></p></div>
    <p id="lostSay" role="status"></p>
    <div id="lostRow" class="row"><button id="lostGo" type="button" class="main">Sign out my other phones</button><button id="lostNot" type="button" class="link">Not now</button></div>
    <div id="lostDone" role="status" hidden><p>Done. Only this phone is signed in as you.</p><p>Your other phones can’t read or save anything in your crew any more. To use one again, open Daily sail there and tap “Use my passkey”. Apps you still want, like Claude, you connect again here.</p><button id="lostOk" type="button" class="main">Back to your crew</button></div>
  </div>
</dialog>
<dialog id="book"`)
html = swap(html, 'class="main">Start sailing</button>\n', `class="main">Start sailing</button>
    <button id="crewOpen" type="button"><i aria-hidden="true"></i><span></span></button>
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
  <p id="version" data-made="${[made, process.env.WORKERS_CI_COMMIT_SHA?.slice(0, 7)].filter(Boolean).join(', ')}">Version from ${made}. <button id="upNow" type="button" class="link">Check for a newer one</button> <span id="upSay" role="status"></span></p>
  <p id="counts">We count how often Daily sail is opened, and which sails are started and finished. No cookies, no names, and nothing that says it was you.</p>
`)
html = swap(html, '<script type="module" src="app.js"></script>', '<script type="module" src="bring.js"></script>\n<script type="module" src="move.js"></script>\n<script type="module" src="port.js"></script>\n<script type="module" src="tally.js"></script>\n<script type="module" src="app.js"></script>\n<script type="module" src="agents.js"></script>\n<script type="module" src="remind.js"></script>')
writeFileSync(join(out, 'index.html'), html)
for (const kind of ['race', 'crew']) writeFileSync(join(out, kind + '.html'), swap(swap(html, shows(LINKS.index), shows(LINKS[kind])), `<link rel="canonical" href="${home}/">`, '<meta name="robots" content="noindex">'))   // the same game, with another card, and not for search engines

const face = (family, weight, style, file) => `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:swap;src:url(${file}.woff2) format("woff2")}`
writeFileSync(join(out, 'fonts/fonts.css'), [
  face('Barlow', 400, 'normal', 'barlow-latin-400-normal'), face('Barlow', 400, 'italic', 'barlow-latin-400-italic'), face('Barlow', 500, 'normal', 'barlow-latin-500-normal'), face('Barlow', 600, 'normal', 'barlow-latin-600-normal'),
  face('Barlow Semi Condensed', 600, 'normal', 'barlow-semi-condensed-latin-600-normal'), face('Barlow Semi Condensed', 700, 'normal', 'barlow-semi-condensed-latin-700-normal'),
  face('Oranienbaum', 400, 'normal', 'oranienbaum-latin-400-normal'),   // the big words while the sea is blood
].join('\n') + '\n')
writeFileSync(join(out, 'app.css'), `/* Only in the app: the crew, the two addresses, the reminder and the version. */
#moved{margin:0 0 -22px}#moved[hidden]{display:none}#movedGo{min-height:44px;text-align:start;text-decoration:none;font-weight:400}#movedGo b{margin-inline-end:6px}#movedGo span{text-decoration:underline;text-underline-offset:4px}@media(min-width:900px){#moved{grid-column:1/-1}}
#agents .rest{gap:26px}#agents section,#agentsAt,#agentsCrew,#agentsList details>div{display:grid;gap:10px;justify-items:start;min-width:0}#agents :is(h3,p){margin:0;max-width:60ch;overflow-wrap:anywhere}#agentsCrew[hidden]{display:none}#agentsAsk{display:grid;gap:8px}#agentsAt strong{font-size:19px;overflow-wrap:anywhere}#agentsList{width:100%}#agentsList details{border-top:1px solid color-mix(in srgb,var(--soft) 40%,transparent)}#agentsList details:last-child{border-bottom:1px solid color-mix(in srgb,var(--soft) 40%,transparent)}#agentsList summary{min-height:54px}#agentsList details>div{padding-bottom:18px}#agentsList ol{list-style:decimal;padding-inline-start:1.4em;display:grid;gap:10px;width:100%;box-sizing:border-box}#agentsList pre{margin:8px 0;padding:10px;border-radius:8px;background:color-mix(in srgb,var(--soft) 18%,transparent);font:15px/1.4 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere}#agentsList .go{display:inline-flex;align-items:center;min-height:44px;font-weight:600}#inAgent{margin-top:8px;color:var(--soft)}#inAgent[hidden]{display:none}
#moveBox>:is(p,ol){max-width:480px;margin:0 0 14px}#moveBox [hidden],#moveBox p:empty{display:none}#moveWhy{font-size:18px}#moveSteps{padding-inline-start:1.3em;display:grid;gap:10px}#moveSay{font-weight:600;color:var(--wind)}#moveBox strong{overflow-wrap:anywhere}#moveBox strong.code{display:block;font:600 22px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.05em}
/* The way in: the second button of the opening. On a wide screen it stays as a name tag once the card is there. */
#crewOpen{display:flex;align-items:center;justify-content:center;gap:10px}
@media(min-width:720px),(min-aspect-ratio:1/1){#stage:not([data-opening]) #hailSays #crewOpen{width:auto;max-width:300px;min-height:44px;padding:4px 14px 4px 6px;border-radius:22px;font-size:16px}}
#crewBox p{overflow-wrap:anywhere}
#crewOpen i{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#fffdf6;color:#0e2231;font-style:normal;font-size:16px}#crewOpen span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#crewBox :is(section,form,#install,#crewIs,#crewIn,#inKey,#askNamed,#inviteNew,#phoneNew,#claudeNew,#claudeCode,#makeOld,#crewOther,#crewLost,#lostWhat,#lostDone){display:grid;gap:10px;justify-items:start;align-content:start}#crewBox :is(form,#askNamed,#crewLetters){width:100%}#crewBox :is(#install,#crewAsk,#crewMake,#crewIn,#crewLost,section,form){max-width:480px}#crewLost ul{list-style:disc;margin:0;padding-inline-start:1.2em;display:grid;gap:8px}#lostWhat>p:first-child{font-size:18px}#phoneNew+p{margin-top:8px}#crewBox [hidden]{display:none}
#crewOut,#crewOut .rest{gap:26px var(--gap)}#crewBox #crewIs{grid-template-columns:minmax(0,1fr);gap:26px var(--gap)}@media(min-width:720px){#crewBox #crewIs{grid-template:auto auto 1fr auto/repeat(2,minmax(0,1fr))}#crewIs>section:first-child{grid-row:1/4}}#crewData{grid-column:1/-1;width:100%}#crewData p{max-width:60ch}#crewData[open]>*+*{margin-top:12px}
#install ol{margin:0;padding-inline-start:1.3em;display:grid;gap:8px}#install p:first-child,#askWhy,#makeWhy,#inWho{font-size:18px}#crewLetters[open] form{margin-top:4px}#makeOld{border-top:1px solid color-mix(in srgb,var(--soft) 40%,transparent);padding-top:14px;width:100%}#crewMake[data-had] #makeOld{order:-1;border-width:0 0 1px;padding:0 0 18px;margin-bottom:8px}#crewStart,#crewStart+section{margin-top:16px}#crewMake[data-had] #makeWhy{order:-2}
#crewBox label{font-weight:600}#crewBox h3{margin:0}#crewBox input,#nameIs{width:100%;box-sizing:border-box;font:inherit;font-size:18px;font-weight:600;line-height:1.2;padding:12px 14px;border-radius:8px;border:1.5px solid var(--landsoft);background:var(--panel);color:var(--ink)}
#crewBox #crewCode{font-family:ui-monospace,Menlo,monospace;letter-spacing:.05em;text-transform:uppercase}#crewBox form:not(#crewAsk,#crewMake) .row{flex-wrap:nowrap;width:100%}#crewBox form .row input{flex:1;min-width:0}
#crewBox :is(p,div):empty{display:none}#crewBox p:is([role=alert],[role=status]):not(#askWhy),#crewBack{font-weight:600}#crewBox [role=alert]{color:var(--wind)}
#crewAll{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}#crewAll li{padding:6px 12px;border-radius:18px;background:color-mix(in srgb,var(--soft) 18%,transparent);font-weight:600;overflow-wrap:anywhere}
#appsAll{list-style:none;margin:0;padding:0;width:100%;display:grid;gap:8px}#appsAll li{display:flex;align-items:center;justify-content:space-between;gap:12px}#appsAll li>span{min-width:0;overflow-wrap:anywhere}#appsAll b,#appsAll small{display:block}#appsAll button{flex:none}#appsAll:empty{display:none}#claudeNew :is(ol,details){margin:0;width:100%;overflow-wrap:anywhere}#claudeNew ol{list-style:decimal;padding-inline-start:1.3em;display:grid;gap:8px;box-sizing:border-box}#claudeNew details[open]>*+*{margin-top:10px}#claudeNew pre{margin:0;padding:10px;border-radius:8px;background:color-mix(in srgb,var(--soft) 18%,transparent);font:15px/1.4 ui-monospace,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere}
#crewBox strong.code{font:600 22px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.05em}.scan{width:min(240px,100%);height:auto;border-radius:10px;background:#fff;fill:#0b2436}
#version button{font:inherit;color:inherit;min-height:44px;padding:0;border:0;margin:0}#upSay:not(:empty){display:block;margin-bottom:8px}
#remindSet{align-items:center}#remindSet[hidden]{display:none}#remindSay:empty{display:none}#remindSay{font-weight:600}
`)
writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify(manifest(), null, 2))
// Search engines may list the first page of the app's own address, and nothing else: every other page and address says noindex (scripts/build.mjs),
// which they have to be let in to read. The ones that draw the little picture beside a link in a message or a post may come in everywhere.
writeFileSync(join(out, 'robots.txt'), [
  ...['Twitterbot', 'facebookexternalhit', 'LinkedInBot', 'Slackbot-LinkExpanding', 'Discordbot', 'TelegramBot', 'WhatsApp'].map((b) => `User-agent: ${b}`), 'Allow: /', '',
  'User-agent: *', 'Disallow: /api/', 'Disallow: /mcp', 'Allow: /mcp/server-card', '', ...preview ? [] : [`Sitemap: ${home}/sitemap.xml`, ''],
].join('\n'))
if (!preview) writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${home}/</loc></url></urlset>\n`)

// A preview can show any weather, whatever the forecast says, to look at it.
if (preview) {
  cpSync(join(root, 'bench/weather.js'), join(out, 'try-weather.js'))
  writeFileSync(join(out, 'app.js'), swap(readFileSync(join(out, 'app.js'), 'utf8'), 'const otherSky = () => null', 'const otherSky = () => globalThis.skyToTry'))
  writeFileSync(join(out, 'index.html'), swap(readFileSync(join(out, 'index.html'), 'utf8'), '</body>', '<script type="module" src="try-weather.js"></script>\n</body>'))
}

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p] })
const files = walk(out).map((p) => relative(out, p)).filter((f) => !/(\.md|\.txt|\.xml)$|^shore|^share\/|^(race|crew)\.html$/.test(f)).sort()
const hash = createHash('sha256'); for (const f of files) hash.update(f).update(readFileSync(join(out, f)))
const version = 'daily-sail-' + hash.digest('hex').slice(0, 12)
const marks = (which) => JSON.stringify(Object.fromEntries(which.map((f) => [f === 'index.html' ? '/' : '/' + f, createHash('sha256').update(readFileSync(join(out, f))).digest('hex').slice(0, 12)])))
// The view for WebGPU is downloaded by the phones that draw with it, and stays on them from then on.
const later = files.filter((f) => f.startsWith('blood/')), first = files.filter((f) => !later.includes(f))
writeFileSync(join(out, 'sw.js'), readFileSync(join(src, 'sw.js'), 'utf8').replace('__VERSION__', version).replace('__FILES__', marks(first)).replace('__LATER__', marks(later)))
const size = (which) => Math.round(which.reduce((n, f) => n + statSync(join(out, f)).size, 0) / 1024) + ' KB'
console.log(version, first.length, 'files,', size(first), 'and for WebGPU', size(later))
