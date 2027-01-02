// Five phones in a real Chrome, against the real server: one starts a crew with a passkey, one comes in by an invite link and
// adds a tablet, a new one gets back in with only the passkey, and one starts a crew by mistake and moves on to the real one. Chrome's own stand-in for Face ID says yes.
// GitHub runs it on every pull request.     pnpm build && node tools/phones.mjs
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { serve } from '../scripts/serve.mjs'
const PORT = 3717, TALK = 9334, O = `http://localhost:${PORT}`, wait = (ms) => new Promise((r) => setTimeout(r, ms)), dir = () => mkdtempSync(join(tmpdir(), 'phones-'))
const app = serve(PORT, { NEW_CREWS: 'open' })
const up = [spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', `--remote-debugging-port=${TALK}`, `--user-data-dir=${dir()}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })]
const until = async (what, look, n = 80) => { for (let i = 0; i < n; i++) { const got = await look().catch(() => null); if (got) return got; await wait(250) } throw new Error('Never happened: ' + what) }
let bad = null; const phones = []
try {
  const { webSocketDebuggerUrl } = await until('Chrome starts', () => fetch(`http://127.0.0.1:${TALK}/json/version`).then((r) => r.json()), 240)   // a minute, because a busy machine takes long to start it
  await until('the server starts', () => fetch(O + '/api/me').then((r) => r.ok), 160)
  const ws = new WebSocket(webSocketDebuggerUrl), waiting = new Map(); let n = 0
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no })
  const ask = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) })) })
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Page.javascriptDialogOpening') ask('Page.handleJavaScriptDialog', { accept: true }, m.sessionId); const w = waiting.get(m.id); waiting.delete(m.id); w?.[m.error ? 1 : 0](m.error ? new Error(m.error.message) : m.result) }

  async function phone(name, path = '/') {
    const { browserContextId } = await ask('Target.createBrowserContext'), { targetId } = await ask('Target.createTarget', { url: 'about:blank', browserContextId, width: 402, height: 874 }), { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true })
    const tell = (method, params) => ask(method, params, sessionId); await tell('Page.enable'); await tell('WebAuthn.enable')
    const { authenticatorId } = await tell('WebAuthn.addVirtualAuthenticator', { options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } })
    const js = async (expression) => { const r = await tell('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true, userGesture: true }); if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`); return r.result.value }
    const p = { js, tell, authenticatorId, says: (what, look) => until(`${name}: ${what}`, () => js(look)), tap: (id) => js(`document.getElementById(${JSON.stringify(id)}).click()`), put: (id, v) => js(`document.getElementById(${JSON.stringify(id)}).value = ${JSON.stringify(v)}`), text: (id) => js(`document.getElementById(${JSON.stringify(id)}).innerText`),
      me: () => js('window.dailySail?.me ?? ""'), names: () => js('Object.values(window.dailySail.names).sort().join()') }
    phones.push([name, p]); await tell('Page.navigate', { url: O + path }); await p.says('the app opens', `!!window.dailySail && document.readyState === 'complete'`); return p
  }

  const opens = (p) => p.says('the app opens again', `document.readyState === 'complete' && !!window.dailySail`)
  // Coming in opens the page once more. Asked in that moment, it says nobody, so ask until it's there.
  const same = (p, who) => p.says('it’s the same person', `document.readyState === 'complete' && window.dailySail?.me === ${JSON.stringify(who)}`)
  const ada = await phone('Ada'); assert.match(await ada.text('crewOpen'), /Start or join a crew/); await ada.tap('crewOpen'); await ada.says('new crews are open', `!document.getElementById('crewStart').hidden`)
  await ada.tap('crewNew'); await wait(800); await ada.tap('makeGo'); assert.match(await ada.js(`document.getElementById('startSay').textContent`), /^A first name/)
  // No to the phone's question means no crew. A yes makes the crew and the passkey in one go.
  await ada.tell('WebAuthn.setUserVerified', { authenticatorId: ada.authenticatorId, isUserVerified: false }); await ada.put('makeName', 'Ada'); await ada.tap('makeGo'); await ada.says('nothing was made', `/there’s no crew yet/.test(document.getElementById('startSay').textContent) && !document.getElementById('makeBare').hidden`); assert.equal(await ada.me(), '')
  await ada.tell('WebAuthn.setUserVerified', { authenticatorId: ada.authenticatorId, isUserVerified: true }); await wait(800); await ada.tap('makeGo'); const id = await ada.says('a crew of one', 'window.dailySail?.me')
  await opens(ada); await ada.says('it says the crew is ready', `!document.getElementById('crewIn').hidden && document.getElementById('crewBox').open && document.getElementById('crewTitle').textContent === 'Your crew is ready, Ada'`); assert.match(await ada.text('inWho'), /Your passkey is saved/); assert.ok(await ada.js(`document.getElementById('inSave').hidden && !document.getElementById('inMore').hidden`))
  const { credentials } = await ada.tell('WebAuthn.getCredentials', { authenticatorId: ada.authenticatorId }); assert.equal(credentials.length, 1); await ada.tap('inGo'); await ada.says('the button is about the crew now, and has the name for a screen reader', `/Your crew/.test(document.getElementById('crewOpen').textContent) && document.getElementById('crewOpen').ariaLabel.includes('Ada')`)
  await ada.tap('crewOpen'); await ada.tap('crewInvite'); const inviteOf = `document.querySelector('#inviteNew .code')?.textContent`, link = '/crew#join=' + await ada.says('an invite', inviteOf); assert.ok(await ada.js(`!!document.querySelector('#inviteNew svg.scan path')`), 'with a square to scan'); console.log('Ada started a crew with a name and a face, and made an invite')

  const bo = await phone('Bo', link); assert.equal(await bo.js('location.hash'), ''); await bo.says('whose invite it is', `document.getElementById('crewTitle').textContent === 'Ada invited you'`); await bo.tap('askGo'); assert.match(await bo.js(`document.getElementById('askSay').textContent`), /^A first name/)
  await bo.put('askName', 'Bo'); await bo.tap('askGo'); await bo.says('in the crew', 'window.dailySail?.me'); assert.equal(await bo.names(), 'Ada,Bo'); await opens(bo); await bo.says('it says welcome', `document.getElementById('crewTitle').textContent === 'You’re in, Bo'`); await bo.tap('inGo'); console.log('Bo came in by the link')
  const again = await phone('Somebody else', link); await again.says('the invite is used up', `/used already/.test(document.getElementById('crewSay').textContent)`); assert.equal(await again.me(), '')

  await bo.tap('crewOpen'); await bo.tap('crewPhone'); const own = await bo.says('a code for a phone of their own', `document.querySelector('#phoneNew .code')?.textContent`), tablet = await phone('Bo’s tablet', '/#join=' + own)
  await tablet.says('it asks if this is Bo', `document.getElementById('crewTitle').textContent === 'Is this you, Bo?'`); await tablet.tap('askGo'); await tablet.says('in as Bo', 'window.dailySail?.me'); await same(tablet, await bo.me()); console.log('Bo added a tablet')

  const later = await phone('Ada’s new phone'); await later.tell('WebAuthn.addCredential', { authenticatorId: later.authenticatorId, credential: credentials[0] })
  await later.tap('crewOpen'); await wait(800); await later.tap('crewKey'); await later.says('back in', 'window.dailySail?.me'); await same(later, id); assert.equal(await later.names(), 'Ada,Bo'); console.log('Ada got back in with the passkey alone')

  // Somebody starts a crew by mistake, and then opens the way into the one they have: no empty crew is left, and what they sailed comes along.
  await ada.tap('crewPhone'); const mine = await ada.says('a code for another phone', `document.querySelector('#phoneNew .code')?.textContent`), oops = await phone('Ada, by mistake'); await oops.js(`localStorage.setItem('daily-sail-log', JSON.stringify([['2026-12-29-lap-me', { date: '2026-12-29', who: 'me', kind: 'lap', ms: 90000, track: [0, 0, 0] }]]))`)
  await oops.tap('crewOpen'); await oops.tap('crewNew'); await wait(800); await oops.put('makeName', 'Ada'); await oops.tap('makeGo'); await oops.says('a crew of one', 'window.dailySail?.me'); await oops.says('the page has opened again', `document.readyState === 'complete' && document.getElementById('crewTitle').textContent === 'Your crew is ready, Ada'`)
  // Closing a screen also takes its step out of the browser's history, a moment later. On a slow machine that landed after the next page had opened, and went back from it.
  await oops.js(`addEventListener('popstate', () => { window.stepped = true }, { once: true })`); await oops.tap('inGo'); await oops.says('its step is out of the history', 'window.stepped'); const wrong = await oops.me(); assert.notEqual(wrong, id)
  await oops.says('the lap is saved there', `JSON.parse(localStorage.getItem('daily-sail-shared') ?? '[]').some(([k]) => k === '2026-12-29-lap-${wrong}')`)
  await oops.tell('Page.navigate', { url: O + '/?again#join=' + mine }); await oops.says('it asks, and says what happens to the empty one', `document.getElementById('crewTitle')?.textContent === 'Is this you, Ada?' && /only you in it, so it closes/.test(document.getElementById('askWhy').textContent)`); await oops.tap('askGo'); await oops.says('in the real crew', `window.dailySail?.me === ${JSON.stringify(id)}`); await opens(oops)
  await oops.says('with the lap', `JSON.parse(localStorage.getItem('daily-sail-shared') ?? '[]').some(([k]) => k === '2026-12-29-lap-${id}')`); assert.equal(await oops.names(), 'Ada,Bo'); console.log('A crew started by mistake was left behind, and the lap came along')

  // An app wants to follow the crew. It sends the browser over from another site, as Claude does, so the sign-in's cookie stays behind and the page has to ask who's here.
  const heard = [], app_ = createServer((r, a) => { heard.push(new URL(r.url, 'http://localhost')); a.end('Back in the app') }).listen(PORT + 5), back = `http://localhost:${PORT + 5}/callback`, { client_id } = await fetch(O + '/oauth/register', { method: 'POST', body: JSON.stringify({ redirect_uris: [back], client_name: 'A test app' }) }).then((r) => r.json())
  const ask_ = `${O}/oauth/authorize?` + new URLSearchParams({ client_id, redirect_uri: back, response_type: 'code', code_challenge_method: 'S256', code_challenge: createHash('sha256').update('v'.repeat(50)).digest('base64url'), state: 'x', resource: O + '/mcp' })
  const comes = async (p) => { await p.tell('Page.navigate', { url: `http://127.0.0.1:${PORT + 5}/` }); await p.says('another site', `document.body?.innerText === 'Back in the app'`); heard.length = 0; await p.js(`void (location.href = ${JSON.stringify(ask_)})`) }, token = async () => { const u = await until('the app gets its answer', async () => heard.find((h) => h.pathname === '/callback')); return fetch(O + '/oauth/token', { method: 'POST', body: new URLSearchParams({ client_id, grant_type: 'authorization_code', code: u.searchParams.get('code') ?? '', redirect_uri: back, code_verifier: 'v'.repeat(50) }) }).then((r) => r.json()) }
  const side = await phone('Bo’s browser', '/#join=' + await (async () => { await opens(bo); if (!await bo.js(`document.getElementById('crewBox').open`)) await bo.tap('crewOpen'); await bo.js(`document.getElementById('phoneNew').replaceChildren()`); await bo.tap('crewPhone'); return bo.says('one more code', `document.querySelector('#phoneNew .code')?.textContent`) })()); await side.says('is it Bo', `document.getElementById('crewTitle').textContent === 'Is this you, Bo?'`); await side.tap('askGo'); await same(side, await bo.me()); await opens(side)
  await comes(side); await side.says('it knows Bo is signed in here', `/signed in here as Bo, in a crew with Ada/.test(document.getElementById('as')?.innerText)`); assert.match(await side.js(`document.querySelector('h1').textContent`), /Let A test app follow your crew/); await side.js(`document.querySelector('#asPhone button').click()`); assert.ok((await token()).access_token, 'one tap')
  await comes(side); await side.says('and once more', `document.readyState === 'complete' && document.getElementById('here')?.hidden === false`); await side.js(`document.querySelector('#noForm button').click()`); await until('a no', async () => heard.some((h) => h.searchParams.get('error') === 'access_denied'))
  const key = await phone('A browser with only Ada’s passkey'); await key.tell('WebAuthn.addCredential', { authenticatorId: key.authenticatorId, credential: { ...(await later.tell('WebAuthn.getCredentials', { authenticatorId: later.authenticatorId })).credentials[0], signCount: 50 } })
  await comes(key); await key.says('nobody is signed in', `document.getElementById('ways') && !document.getElementById('ways').hidden && !document.getElementById('withKey').hidden`); await wait(800); await key.tap('withKey'); const adas = (await token()).access_token; assert.ok(adas, 'with a face'); await key.tell('Page.navigate', { url: O + '/' }); await key.says('the app is open', `!!window.dailySail`); assert.equal(await key.me(), '', 'and that browser isn’t signed in by it')
  await side.tell('Page.navigate', { url: O + '/' }); await opens(side); await side.tap('crewOpen'); await side.says('it’s in the list', `/A test app/.test(document.getElementById('appsAll').innerText)`); // A new version of the page can take over in the middle of this, so it taps until it's done, as a person would.
  await side.says('and ended', `(() => { const b = document.querySelector('#appsAll button'); if (b && !b.disabled) b.click(); return !!window.dailySail?.me && !b && /is disconnected|Nothing is connected/.test(document.getElementById('appsSay').textContent) })()`); app_.close(); console.log('An app connected with one tap and with a passkey, and Bo ended it')

  // Ada lost a phone. From the new one she signs out everywhere else. Her other phones are out, Bo isn't, and what waited on one of them still does.
  const out = (p) => p.says('it’s signed out', `document.readyState === 'complete' && window.dailySail && !window.dailySail.me`), look_ = (p) => p.js(`dispatchEvent(new Event('online'))`)
  const reads = () => fetch(O + '/mcp', { method: 'POST', headers: { authorization: `Bearer ${adas}`, 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) }).then((r) => r.status); assert.equal(await reads(), 200)
  // Chrome's stand-in counts on each phone by itself, where a real passkey that's on two phones doesn't count at all. So each one starts above the last.
  const counts = async (p, signCount) => { await p.tell('WebAuthn.clearCredentials', { authenticatorId: p.authenticatorId }); await p.tell('WebAuthn.addCredential', { authenticatorId: p.authenticatorId, credential: { ...credentials[0], signCount } }) }; await counts(later, 100)
  await opens(later); await later.tap('crewOpen'); await later.tap('crewOutAll'); await later.says('what will happen', `!document.getElementById('crewLost').hidden && document.getElementById('lostGo').textContent === 'Sign out my other phones' && !document.getElementById('lostGo').disabled`)
  await later.tell('WebAuthn.setUserVerified', { authenticatorId: later.authenticatorId, isUserVerified: false }); await later.tap('lostGo'); await later.says('a no changes nothing', `/nothing changed/.test(document.getElementById('lostSay').textContent) && !document.getElementById('lostGo').disabled`); await later.tell('WebAuthn.setUserVerified', { authenticatorId: later.authenticatorId, isUserVerified: true }); await look_(ada); await wait(500); assert.equal(await ada.me(), id)
  await later.tap('lostGo'); await later.says('done', `!document.getElementById('lostDone').hidden`); for (const p of [ada, oops]) { await look_(p); await out(p) } await look_(later); await look_(bo); await wait(500); assert.equal(await later.me(), id); assert.equal(await reads(), 401, 'her app is out too'); assert.notEqual(await bo.me(), ''); await later.tap('lostOk'); await later.says('back at the crew', `!document.getElementById('crewIs').hidden`); await later.tap('crewClose')
  if (await ada.js(`document.getElementById('crewBox').open`)) await ada.tap('crewClose');
  await counts(ada, 200)
  await ada.tap('crewOpen'); await wait(800); await ada.tap('crewKey'); await ada.says('the passkey brings it back', `window.dailySail?.me === ${JSON.stringify(id)}`); await opens(ada)
  // Bo has no passkey yet, so that comes first. Then the tablet is out.
  await opens(bo); if (!await bo.js(`document.getElementById('crewBox').open`)) await bo.tap('crewOpen'); await bo.tap('crewOutAll'); await bo.says('a passkey first', `document.getElementById('lostGo').textContent === 'Save a passkey' && !document.getElementById('lostGo').disabled`); await wait(800); await bo.tap('lostGo'); await bo.says('saved', `/^Your passkey is saved/.test(document.getElementById('lostSay').textContent) && document.getElementById('lostGo').textContent === 'Sign out my other phones' && !document.getElementById('lostGo').disabled`)
  await bo.tap('lostGo'); await bo.says('done', `!document.getElementById('lostDone').hidden`); await look_(tablet); await out(tablet); assert.notEqual(await bo.me(), ''); console.log('Ada and Bo each signed out their other phones, and nobody else’s')

  await opens(later); await later.tap('crewOpen'); await later.says('it knows of the passkey', `/^You have a passkey/.test(document.getElementById('keySay').textContent)`)
  await later.tap('crewForget'); await later.says('gone', `window.dailySail && !window.dailySail.me`); const none = await phone('With a dead passkey'); await none.tell('WebAuthn.addCredential', { authenticatorId: none.authenticatorId, credential: { ...credentials[0], signCount: 9 } })
  await none.tap('crewOpen'); await wait(800); await none.tap('crewKey'); await none.says('the passkey opens nothing now', `/doesn’t open a crew/.test(document.getElementById('keyNo').textContent)`); assert.equal(await none.me(), ''); console.log('Ada left for good, and the passkey opens nothing')
} catch (e) {
  // What the phone it happened on knows by then: who it is, what waits there, and each of its calls with when, how long and the answer.
  bad = e; for (const [name, p] of phones) if (e.message.includes(name + ':')) console.error(name, await p.js(`(() => { const k = (n) => (JSON.parse(localStorage.getItem('daily-sail-' + n) ?? '[]') ?? []).map?.(([id]) => id) ?? null; return JSON.stringify({ at: location.href, ready: document.readyState, since: Math.round(performance.now()), me: window.dailySail?.me, crew: localStorage.getItem('daily-sail-crew'), title: document.getElementById('crewTitle')?.textContent, saving: document.getElementById('saving')?.textContent, log: k('log'), queue: k('queue'), shared: k('shared'), worker: navigator.serviceWorker.controller?.state ?? null, calls: performance.getEntriesByType('resource').filter((r) => /\\/api\\/|sw\\.js/.test(r.name)).map((r) => [new URL(r.name).pathname, Math.round(r.startTime), Math.round(r.duration), r.responseStatus]) }, null, 1) })()`).catch(String))
} finally { for (const p of up) p.kill(); app.stop() }
if (bad) { console.error(bad, '\n' + app.said().split('\n').filter((l) => /\/api\/|rror/.test(l)).slice(-60).join('\n')); process.exit(1) }
console.log('Five phones, one crew: all of it works.'); process.exit(0)
