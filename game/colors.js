// The one way a canvas gets its colors. The page's colors are written with light-dark(), and a canvas can't
// read that, so the browser works each one out on a hidden element first and hands back plain rgb().
export function colorsOf(el, names) {
  const probe = document.createElement('i'), css = getComputedStyle(el)
  probe.hidden = true; el.append(probe)
  const out = {}
  for (const n of names) { probe.style.color = `var(--${n})`; out[n] = getComputedStyle(probe).color || css.getPropertyValue('--' + n).trim() }
  probe.remove()
  return out
}
