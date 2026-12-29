// Nothing hides below the edge without a sign. Where a card or a window has more than it can show, a button at its
// lower edge says "More below" and goes there. It leaves when you've seen the end.
const SOME = 10   // points: less than this is only air
const seen = (el) => el.checkVisibility?.() ?? el.getClientRects().length > 0
/** How far what's in a card goes on below what you see of it. A card's own buttons stay put, so it's cut off where they start. */
export function below(root) {
  const go = root.querySelector(':scope>.go, :scope>*>.go')
  if (!go || !seen(go)) return root.scrollHeight - root.clientHeight - root.scrollTop
  const last = [...go.parentElement.children].filter((e) => e !== go && seen(e)).map((e) => e.getBoundingClientRect().bottom)
  return Math.max(0, ...last) - go.getBoundingClientRect().top
}
export function createEdges(roots) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), all = roots.map((root) => {
    const go = root.querySelector(':scope>.go, :scope>*>.go'), foot = go ?? document.createElement('div'), cue = document.createElement('button')
    if (!go) { foot.className = 'foot'; root.append(foot) }
    // For eyes and thumbs. A screen reader reads on by itself, and Tab scrolls by itself.
    cue.className = 'cue'; cue.type = 'button'; cue.tabIndex = -1; cue.setAttribute('aria-hidden', 'true'); cue.innerHTML = '<span>More below</span>'; foot.append(cue)
    cue.onclick = () => (root.scrollHeight > root.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(root).overflowY) ? root : window).scrollBy({ top: Math.min(below(root) + 8, (Math.min(innerHeight, root.clientHeight)) * 0.6), behavior: calm.matches ? 'instant' : 'smooth' })
    return { root, foot }
  })
  let due = 0
  const look = () => { due = 0; for (const { root, foot } of all) { const on = seen(root) && below(root) > SOME; if (on !== 'more' in foot.dataset) on ? foot.dataset.more = '' : delete foot.dataset.more } }
  const soon = () => { due ||= requestAnimationFrame(look) }
  const size = new ResizeObserver(soon), words = new MutationObserver(soon)
  for (const { root } of all) { size.observe(root); const go = root.querySelector(':scope>.go, :scope>*>.go'); if (go) for (const part of go.parentElement.children) size.observe(part); words.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open', 'data-step', 'class'] }); root.addEventListener('scroll', soon, { passive: true }) }
  addEventListener('scroll', soon, { passive: true }); addEventListener('resize', soon); document.fonts?.ready.then(soon); soon()
}
