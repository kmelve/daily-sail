// The phone's Back leaves a screen that fills the window, the way it leaves a page. Closing it any other way takes the step back out again.
export function backLeaves(box) {
  let on = false
  addEventListener('popstate', () => { if (on) { on = false; box.close() } })
  box.addEventListener('close', () => { if (!on || box.open) return; on = false; history.back() })
  return () => { if (on) return; try { history.pushState({ screen: box.id }, ''); on = true } catch { /* a page inside another page may not */ } }
}
/** The cross in the corner. */
export const CROSS = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
