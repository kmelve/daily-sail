// The live line between this phone and the crew's race room. It comes back by itself after a lost signal, and it knows how far the
// server's clock is from this phone's, so both phones start at the same moment. Everything a race can't do without, your time and
// how it went, also goes by an ordinary request, for a phone whose line hangs. The room itself is server/lib/race.ts.
export function createWire({ url, post, on, Socket = globalThis.WebSocket, now = () => Date.now(), later = setTimeout, every = setInterval, stop = clearInterval, off = 0 }) {
  let line = null, open = false, over = false, tries = 0, best = Infinity, heard = 0, asked = 0, timer = null, beat = 0
  const tell = (what) => { try { if (open) { line.send(JSON.stringify(what)); return true } } catch { /* then it's gone */ } return false }
  const ask = () => { asked = now(); tell({ t: 'time', c: asked }) }
  function drop(again = true) {
    const old = line; line = null; const was = open; open = false
    if (old) { old.onopen = old.onmessage = old.onclose = old.onerror = null; try { old.close() } catch { /* closed already */ } }
    if (again && !over) { clearTimeout(timer); timer = later(join, Math.min(8000, 400 * 1.7 ** tries++)) }
    if (was || (tries > 2 && !over)) on.line?.(false)
  }
  function join() {
    if (over || line) return
    let mine; try { mine = line = new Socket(url) } catch { return drop() }
    const from = now(); heard = from
    mine.onopen = () => { if (line !== mine) return; open = true; tries = 0; heard = now(); best = Infinity; ask(); on.line?.(true) }
    mine.onmessage = (e) => {
      if (line !== mine) return; heard = now()
      if (e.data === 'pong') return
      let m; try { m = JSON.parse(e.data) } catch { return }
      if (m.t === 'time') { const there = now() - m.c; if (there >= 0 && there < best) { best = there; off = m.s - (m.c + there / 2) } return }
      if (m.t === 'room' && best === Infinity) off = m.now - now()
      on[m.t]?.(m)
    }
    mine.onclose = (e) => { if (line !== mine) return; if (e?.code === 4001) { over = true; drop(false); on.elsewhere?.() } else drop() }
    mine.onerror = () => { if (line === mine) drop() }
  }
  // Looks after the line. One that opens but stays silent, or never opens, as Safari's can after a call, is given up for a new one.
  const care = every(() => {
    if (over || !line) return
    const quiet = now() - heard
    if (quiet > (open ? 12000 : 8000)) return drop()
    if (!open) return
    if (++beat % 5 === 0) { try { line.send('ping') } catch { drop() } }
    if (now() - asked > (best === Infinity ? 1500 : 15000)) ask()
  }, 1000)
  join()
  return {
    tell, post,
    get open() { return open }, get tries() { return tries },
    /** What the server's clock says now, in ms. */
    clock: () => now() + off, get off() { return off },
    /** After a call or a locked screen the old line may look fine and be dead. */
    fresh() { if (over) return; tries = 0; clearTimeout(timer); drop(false); join() },
    close() { over = true; clearTimeout(timer); stop(care); drop(false) },
  }
}
