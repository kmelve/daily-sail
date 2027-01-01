// The steps to connect an assistant or a coding agent, one place for all of them: the page at /#agents shows them, the crew screen leads
// there, and test/agents.test.ts keeps the README the same. Each comes from that app's own pages (`from`), read on the day in CHECKED.
export const CHECKED = '2027-01-01', NAME = 'daily-sail'
const open = (scheme, name, to) => ({ go: scheme + to, name })
/** at: the address of our server. A step is words, { run } a command, or { go, name } a link that opens the app itself. */
export const AGENTS = (at) => [
  { id: 'claude', name: 'Claude', from: 'https://claude.com/docs/connectors/custom/add-unlisted', steps: [
    'On the web or in the desktop app, open Customize, then Connectors.', 'Press “Add custom connector”, paste the address and press Add.', 'Press Connect.'],
    note: 'The free plan has room for one custom connector. On Team and Enterprise an owner adds it first. It belongs to your account, so add it once, not on each device.' },
  { id: 'claude-code', name: 'Claude Code', from: 'https://code.claude.com/docs/en/mcp', steps: [
    'In a terminal:', { run: `claude mcp add --transport http --scope user ${NAME} ${at}` }, 'Start Claude Code, type /mcp, pick daily-sail and sign in.'],
    note: 'Ask it to tell you about finished sails, and it checks on a timer while it’s open. On Pro, Max or Ultra it can hear at once: start it with CLAUDE_CODE_EXPERIMENTAL_MCP_EVENTS=1 in front (a beta).' },
  { id: 'chatgpt', name: 'ChatGPT', from: 'https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt', steps: [
    'On the web, open Plugins, press the plus and pick “Add custom MCP server”.', 'Name it Daily sail, paste the address and pick OAuth.', 'In a chat, type @ and pick Daily sail.'],
    note: 'OpenAI lists this for Pro, Business, Enterprise and Edu, on the web only. A workspace can switch it off.' },
  { id: 'codex', name: 'Codex', from: 'https://learn.chatgpt.com/docs/extend/mcp', steps: [
    'In a terminal:', { run: `codex mcp add ${NAME} --url ${at}` }, { run: `codex mcp login ${NAME}` }],
    note: 'In the desktop app: Settings, MCP servers, Add server, then Streamable HTTP and the address. Save, restart and press Authenticate.' },
  { id: 'grok-build', name: 'Grok Build (was Cursor)', from: 'https://docs.grok.com/build/agents-window/mcp/install-links', steps: [
    open('cursor://anysphere.cursor-deeplink/mcp/install?', 'Open Grok Build', `name=${NAME}&config=${encodeURIComponent(btoa(JSON.stringify({ url: at })))}`), 'Or put this in ~/.cursor/mcp.json:', { run: JSON.stringify({ mcpServers: { [NAME]: { url: at } } }, null, 2) }, 'Sign in when it asks.'] },
  { id: 'vs-code', name: 'VS Code', from: 'https://code.visualstudio.com/docs/agent-customization/mcp-servers', steps: [
    open('vscode:mcp/install?', 'Open VS Code', encodeURIComponent(JSON.stringify({ name: NAME, type: 'http', url: at }))), 'Or open the Command Palette, run “MCP: Add Server”, pick HTTP and paste the address.', 'Sign in when it asks.'],
    note: 'You use it in Copilot’s chat.' },
  { id: 'opencode', name: 'opencode', from: 'https://opencode.ai/docs/mcp-servers/', steps: [
    'In a terminal:', { run: `opencode mcp add ${NAME} --url ${at} --global` }, { run: `opencode mcp auth ${NAME}` }] },
]

const el = (tag, set = {}, ...inside) => { const e = Object.assign(document.createElement(tag), set); e.append(...inside); return e }
const COPIED = 'Copied', NOT = 'Press and hold it to copy'
/** A button that copies, and says on itself whether it did. */
function copying(what, name, about) {
  const b = el('button', { type: 'button', textContent: name, ariaLabel: about }); let back = 0
  b.onclick = () => navigator.clipboard.writeText(what).then(() => COPIED, () => NOT).then((t) => { b.textContent = t; b.ariaLabel = t; clearTimeout(back); back = setTimeout(() => { b.textContent = name; b.ariaLabel = about }, 2500) })
  return b
}
function stepsOf(a) {
  const list = el('ol')
  for (const s of a.steps) {
    if (typeof s === 'string') list.append(el('li', {}, s))
    else if (s.run) (list.lastElementChild ?? list.appendChild(el('li'))).append(el('pre', { textContent: s.run }), copying(s.run, 'Copy', `Copy this for ${a.name}`))
    else list.append(el('li', {}, el('a', { href: s.go, className: 'go', textContent: s.name })))
  }
  return el('details', { name: 'agent', id: 'agent-' + a.id }, el('summary', { textContent: a.name }), el('div', {}, list, ...(a.note ? [el('p', { textContent: a.note })] : []), el('p', {}, el('a', { href: a.from, target: '_blank', rel: 'noopener', textContent: `${a.name.replace(/ \(.*/, '')}’s own page about it` }))))
}
if (globalThis.document && document.getElementById('agents')) {
  const $ = (id) => document.getElementById(id), at = `${window.dailySailHome ?? location.origin}/mcp`, box = $('agents')
  $('agentsAt').replaceChildren(el('strong', { textContent: at }), copying(at, 'Copy the address', 'Copy the address'))
  $('agentsList').replaceChildren(...AGENTS(at).map(stepsOf))
  const show = () => { $('agentsCrew').hidden = !!window.dailySail?.me; box.showModal() }
  $('agentsGo').onclick = (e) => { e.preventDefault(); show() }; $('agentsClose').onclick = () => box.close()
  $('agentsStart').onclick = () => { box.close(); $('crewOpen').click() }
  addEventListener('agents', show)
  // The page has an address of its own, to send to somebody. app.js makes every screen close with Back, so this waits until it has.
  const asked = () => { if (location.hash !== '#agents' || $('stage').dataset.state === 'race') return; history.replaceState(null, '', location.pathname + location.search); show() }
  addEventListener('hashchange', asked); if (document.readyState === 'complete') asked(); else addEventListener('load', asked, { once: true })
}
