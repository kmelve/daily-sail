// Only on a preview: this address plays the one the app moved away from, and the branch's own address plays the new one (app/move.js).
//   /old?off=1       stop that           /old?log=3    with three laps that were sailed without a crew
//   Open it on another address of the preview, such as the one Cloudflare gives each push. Its comment on the pull request has them.
const q = new URLSearchParams(location.search), key = 'daily-sail-', day = (i) => new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)
if (q.has('off')) { localStorage.removeItem(key + 'plays-old'); document.querySelector('p').firstChild.textContent = 'This address is an ordinary preview again. ' } else localStorage.setItem(key + 'plays-old', 'true')
if (q.has('log')) { const all = Array.from({ length: +q.get('log') }, (_, i) => [`${day(i)}-lap-me`, { date: day(i), who: 'me', kind: 'lap', ms: 90_000 + i * 1000 }]); for (const k of ['log', 'queue']) localStorage.setItem(key + k, JSON.stringify(all)) }
