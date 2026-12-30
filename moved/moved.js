// The page at the old address. What this phone kept by itself goes along in the link (app/bring.js).
import { pack } from '/bring.js'
navigator.serviceWorker?.register('/sw.js', { updateViaCache: 'none' }).catch(() => {})
pack(localStorage).then(({ n, text }) => {
  if (!n) return
  const own = document.getElementById('own'), go = document.getElementById('go')
  own.textContent = `This phone also keeps ${n === 1 ? '1 entry' : `${n} entries`} of its own. The button takes ${n === 1 ? 'it' : 'them'} along, and your first code adds ${n === 1 ? 'it' : 'them'} to your crew’s log.`; own.hidden = false
  go.href += '#bring=' + text
}, () => {})
