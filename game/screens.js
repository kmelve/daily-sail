// Screens that fill the window: the small games, the places, the lessons, the points, the crew. All of them open and close the same
// way: a cross in the corner, Esc, and the phone's own Back button. What they look like is THE FRAME in style.css.
export const CROSS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'

/* Each open screen is a step in the browser's history, so Back closes the one on top and nothing else. Closed any other way, its step
   goes too, unless another screen opens in the same breath and takes it over. */
export function steps(history, later = setTimeout) {
  const open = []; let spare = 0, going = 0, waiting = 0
  const add = () => { if (spare) spare--; else if (going) waiting++; else history.pushState({ screen: true }, '') }
  return {
    opened(box) { if (!open.includes(box)) { open.push(box); add() } },
    closed(box) {
      const i = open.indexOf(box); if (i < 0) return
      open.splice(i, 1); spare++; later(() => { if (spare) { const n = spare; spare = 0; going++; history.go(-n) } }, 0)
    },
    back() { if (going) { going--; while (!going && waiting) { waiting--; history.pushState({ screen: true }, '') } return } open.pop()?.close() },
  }
}
/** boxes: the dialogs. quiet(): true while a test goes through them, so it leaves no trail. */
export function createScreens(boxes, quiet = () => false) {
  const way = steps(history)
  addEventListener('popstate', () => way.back())
  for (const box of boxes) {
    const shut = box.querySelector(':scope>header>button'), show = box.showModal
    shut.innerHTML = CROSS; shut.setAttribute('aria-label', box.dataset.leave ?? 'Close')
    // The screen itself takes the focus, not its cross, or Enter would shut it.
    box.showModal = () => { if (!box.open) { show.call(box); box.scrollTop = 0; if (!quiet()) try { way.opened(box) } catch { /* a page inside another page may not */ } } box.focus({ preventScroll: true }) }
    box.addEventListener('close', () => { if (!box.open) way.closed(box) })
  }
}
