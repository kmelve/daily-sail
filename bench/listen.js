// The test page for apps that listen (bench/listen.html). It listens to both events, each by an open line and by asking.
import { Client, StreamableHTTPClientTransport, UnauthorizedError } from '@modelcontextprotocol/client'
import { EventsClientExtension } from '@modelcontextprotocol/client/ext/events'
const $ = (id) => document.getElementById(id), at = location.origin, back = at + '/listen', get = (k) => JSON.parse(sessionStorage.getItem('listen-' + k) ?? 'null'), put = (k, v) => sessionStorage.setItem('listen-' + k, JSON.stringify(v))
const say = (t) => { $('is').textContent = t }, heard = (t) => { const li = document.createElement('li'); li.textContent = `${new Date().toLocaleTimeString()}  ${t}`; $('heard').prepend(li) }
const auth = {
  redirectUrl: back, clientMetadata: { client_name: 'The test page', redirect_uris: [back], token_endpoint_auth_method: 'none', grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'] },
  clientInformation: () => get('client') ?? undefined, saveClientInformation: (c) => put('client', c), tokens: () => get('tokens') ?? undefined, saveTokens: (t) => put('tokens', t),
  codeVerifier: () => get('verifier'), saveCodeVerifier: (v) => put('verifier', v), redirectToAuthorization: (u) => { location.href = u },
}
let client = null
async function connect() {
  const events = new EventsClientExtension(), line = new StreamableHTTPClientTransport(new URL(at + '/mcp'), { authProvider: auth }), code = new URLSearchParams(location.search)
  if (code.has('error')) { history.replaceState(null, '', '/listen'); return say('You said no.') }
  if (code.has('code')) { history.replaceState(null, '', '/listen'); await line.finishAuth(code) }
  client = new Client({ name: 'test page', version: '1' }, { versionNegotiation: { mode: 'auto' }, extensions: [events] }); client.onerror = (e) => heard('(trouble) ' + e.message)
  try { await client.connect(line) } catch (e) { if (e instanceof UnauthorizedError) return say('Going to the sign-in…'); throw e }
  say(`Connected. Events: ${events.supported ? (await events.list()).events.map((e) => e.name).join(', ') : 'none'}. Tools: ${(await client.listTools()).tools.map((t) => t.name).join(', ')}.`)
  for (const [name, args] of [['crew.result', { who: 'everyone' }], ['game.updated', {}]]) for (const delivery of ['push', 'poll']) void listen(events, name, args, delivery)
}
async function listen(events, name, args, delivery) {
  const how = delivery === 'push' ? 'open line' : 'asking', k = `${name} ${delivery}`
  try {
    // Asking goes by the pace the server gives, so its news comes minutes later.
    const sub = await events.subscribe({ name, arguments: args, delivery, cursor: get(k), onGap: () => heard(`${name}, ${how}: something is missing`) }); put(k, sub.cursor); heard(`${name}, ${how}: listening from ${sub.cursor}`)
    for await (const e of sub) { heard(`${name}, ${how}: ${JSON.stringify(e.data)}`); put(k, e.cursor ?? sub.cursor) }
    heard(`${name}, ${how}: ended`)
  } catch (e) { heard(`${name}, ${how}: over. ${e.kind ?? ''} ${e.message}`) }
}
const post = (path, body) => fetch(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json())
const sail = (who) => async () => { await post('/api/leave', {}); await post('/api/join', { code: 'PREVIEW-' + who.toUpperCase() }); const date = new Date().toISOString().slice(0, 10), n = 1e5 + Math.round(Math.random() * 5e4); const r = await post('/api/log', { changes: [{ id: `${date}-real${n}-${who}`, entry: { date, who, kind: 'real', ms: n, kn: 12, far: 'short' } }] }); heard(`(${who} sailed: ${JSON.stringify(r.saved)})`) }
$('bo').onclick = sail('bo'); $('ada').onclick = sail('ada'); $('connect').onclick = () => connect().catch((e) => say('That didn’t work: ' + e.message)); $('forget').onclick = () => { sessionStorage.clear(); location.href = '/listen' }
const askFor = async (name, args) => { try { $('told').textContent = JSON.stringify(JSON.parse((await client.callTool({ name, arguments: args })).content[0].text), null, 1).slice(0, 1500) } catch (e) { $('told').textContent = 'No: ' + e.message } }
$('tool').onclick = () => askFor('sailing_stats', {}); $('windOf').onsubmit = (e) => { e.preventDefault(); askFor('sailing_wind', { place: $('town').value, hours: 48 }) }
$('end').onclick = async () => { const l = (await fetch('/api/me').then((r) => r.json())).links?.[0]; if (!l) return heard('(whoever is signed in here has connected nothing)'); const left = (await post('/api/unlink', { id: l.id })).links; heard(`(disconnected ${l.app}, ${left.length} left)`) }
if (location.search || get('tokens')) $('connect').click()
