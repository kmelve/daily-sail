// Only on previews: other weather than the forecast's, to look at without waiting for it. Nothing but the picture follows.
const KINDS = [['The forecast’s own weather'], ['Clear', 'Clear', 0, 10], ['Partly cloudy', 'Partly cloudy', 0, 10], ['Mostly cloudy', 'Mostly cloudy', 10, 10], ['Cloudy', 'Cloudy', 10, 10], ['Drizzle', 'Drizzle', 70, 5],
  ['Rain', 'Rain', 80, 4], ['Showers', 'Showers', 70, 6], ['Thunderstorms', 'Thunderstorms', 80, 4], ['Snow', 'Snow', 80, 2], ['Haze, 3 miles', 'Haze', 0, 3], ['Fog, 1 mile', 'Fog', 0, 1], ['Fog, a quarter mile', 'Fog', 0, 0.25], ['30% chance of rain', 'Rain', 30, 10]]
const pick = document.createElement('select'), stage = document.getElementById('stage')
pick.setAttribute('aria-label', 'Try other weather'); pick.style.cssText = 'position:absolute;z-index:30;inset-block-start:42%;inset-inline-start:8px;width:auto;max-width:170px;min-height:40px;font:600 14px/1.2 Barlow,Arial,sans-serif;color:#fff;background-color:rgb(8 26 41/.72);border:1px solid rgb(255 255 255/.4);border-radius:12px;padding:6px 10px;color-scheme:dark;pointer-events:auto'
pick.append(...KINDS.map(([name], i) => new Option(name, String(i))))
pick.onchange = () => { const [, words, rain, miles] = KINDS[+pick.value]; globalThis.skyToTry = words ? { words, rain, miles } : null; pick.blur() }
for (const type of ['keydown', 'pointerdown', 'touchstart']) pick.addEventListener(type, (e) => e.stopPropagation())
stage.append(pick)
const show = () => { pick.hidden = 'opening' in stage.dataset || !document.getElementById('mode-real').checked && !globalThis.skyToTry }
show(); setInterval(show, 500)
