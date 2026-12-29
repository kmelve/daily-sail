// Three phones in a real Chrome, against the real server: one starts a crew and saves a passkey, one comes in by an
// invite link, and a new one gets back in with only the passkey. Chrome's own stand-in for Face ID says yes.
// GitHub runs it on every pull request.     npm run web && npx eve build && node tools/phones.mjs
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const PORT = 3717, EVE = 3718, TALK = 9334, O = `http://localhost:${PORT}`, at = (p) => fileURLToPath(new URL('../' + p, import.meta.url)), wait = (ms) => new Promise((r) => setTimeout(r, ms)), dir = () => mkdtempSync(join(tmpdir(), 'phones-'))
const env = { ...process.env, PORT: String(EVE), EVE_PORT: String(EVE), APP_ORIGIN: O, NEW_CREWS: 'open', LOCAL_STORE: dir() }
const up = [spawn(at('node_modules/.bin/eve'), ['start', '--port', String(EVE)], { cwd: at(''), env, stdio: 'ignore' }), spawn(process.execPath, [at('scripts/local.mjs')], { env: { ...env, PORT: String(PORT) }, stdio: 'ignore' }),
  spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', `--remote-debugging-port=${TALK}`, `--user-data-dir=${dir()}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })]
const until = async (what, look, n = 80) => { for (let i = 0; i < n; i++) { const got = await look().catch(() => null); if (got) return got; await wait(250) } throw new Error('Never happened: ' + what) }
let bad = null
try {
  const { webSocketDebuggerUrl } = await until('Chrome starts', () => fetch(`http://127.0.0.1:${TALK}/json/version`).then((r) => r.json()))
  await until('the server starts', () => fetch(O + '/api/me').then((r) => r.ok))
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
    await tell('Page.navigate', { url: O + path }); await p.says('the app opens', `!!window.dailySail && document.readyState === 'complete'`); return p
  }

  const ada = await phone('Ada'); await ada.tap('crewFirst'); await ada.says('new crews are open', `!document.getElementById('crewStart').hidden`)
  await ada.tap('crewMake'); await ada.says('it asks for a name', `!!document.getElementById('makeName')`); await ada.put('makeName', 'Ada'); await ada.tap('crewMake'); const id = await ada.says('a crew of one', 'window.dailySail?.me')
  await ada.says('the app opens again', `document.readyState === 'complete'`); await ada.tap('crewOpen'); await ada.tap('crewInvite'); const link = await ada.says('an invite', `document.querySelector('#inviteNew p')?.textContent`); console.log('Ada started a crew and made an invite')

  const bo = await phone('Bo', link.slice(O.length)); assert.equal(await bo.js('location.hash'), ''); assert.ok(await bo.js(`document.getElementById('crewBox').open`)); await bo.tap('crewGo')
  await bo.says('it asks for a name', `!document.getElementById('crewNamed').hidden`); await bo.put('crewName', 'Bo'); await bo.tap('crewGo'); await bo.says('in the crew', 'window.dailySail?.me'); assert.equal(await bo.names(), 'Ada,Bo'); console.log('Bo came in by the link')
  const again = await phone('Somebody else', link.slice(O.length)); await again.tap('crewGo'); await again.says('the invite is used up', `/used already/.test(document.getElementById('crewSay').textContent)`); assert.equal(await again.me(), '')

  await ada.tap('keyAdd'); await ada.says('the passkey is saved', `/^Saved/.test(document.getElementById('keySay').textContent)`); const { credentials } = await ada.tell('WebAuthn.getCredentials', { authenticatorId: ada.authenticatorId }); assert.equal(credentials.length, 1)
  const later = await phone('Ada’s new phone'); await later.tell('WebAuthn.addCredential', { authenticatorId: later.authenticatorId, credential: credentials[0] })
  await later.tap('crewFirst'); await wait(800); await later.tap('crewKey'); await later.says('back in', 'window.dailySail?.me'); assert.equal(await later.me(), id); assert.equal(await later.names(), 'Ada,Bo'); console.log('Ada got back in with the passkey alone')

  await later.says('the app opens again', `document.readyState === 'complete'`); await later.tap('crewOpen'); await later.says('it knows of the passkey', `/^You have a passkey/.test(document.getElementById('keySay').textContent)`)
  await later.tap('crewForget'); await later.says('gone', `window.dailySail && !window.dailySail.me`); const none = await phone('With a dead passkey'); await none.tell('WebAuthn.addCredential', { authenticatorId: none.authenticatorId, credential: { ...credentials[0], signCount: 9 } })
  await none.tap('crewFirst'); await wait(800); await none.tap('crewKey'); await none.says('the passkey opens nothing now', `/doesn’t open a crew/.test(document.getElementById('crewSay').textContent)`); assert.equal(await none.me(), ''); console.log('Ada left for good, and the passkey opens nothing')
} catch (e) { bad = e } finally { for (const p of up) p.kill() }
if (bad) { console.error(bad); process.exit(1) }
console.log('Three phones, one crew: all of it works.'); process.exit(0)
