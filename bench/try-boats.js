// Only on previews: a boat of any kind close in front of you as you cast off, to look at without waiting for one. Its blue light flashes, if it has one.
const KINDS = [['Meet: nobody extra', ''], ['Patrol boat', 'patrol'], ['Patrol ship', 'cutter'], ['Rescue boat', 'rescue'], ['Pilot boat', 'pilot'], ['Navy ship', 'warship']]
const pick = document.createElement('select'), stage = document.getElementById('stage')
pick.setAttribute('aria-label', 'Meet a boat'); pick.style.cssText = 'position:absolute;z-index:30;inset-block-start:calc(42% + 48px);inset-inline-start:8px;width:auto;max-width:170px;min-height:40px;font:600 14px/1.2 Barlow,Arial,sans-serif;color:#fff;background-color:rgb(8 26 41/.72);border:1px solid rgb(255 255 255/.4);border-radius:12px;padding:6px 10px;color-scheme:dark;pointer-events:auto'
pick.append(...KINDS.map(([name, kind]) => new Option(kind ? `Meet: ${name.toLowerCase()}` : name, kind)))
pick.onchange = () => { globalThis.boatToTry = pick.value; pick.blur() }
for (const type of ['keydown', 'pointerdown', 'touchstart']) pick.addEventListener(type, (e) => e.stopPropagation())
stage.append(pick)
const show = () => { pick.hidden = 'opening' in stage.dataset || !document.getElementById('mode-real').checked }
show(); setInterval(show, 500)
