// Any page of this preview in a frame as big as a phone: /phone?s=390x844&p=/sounds
const q = new URLSearchParams(location.search), [w, h] = (q.get('s') ?? '390x844').split('x'), f = document.getElementById('f'), p = q.get('p') ?? '/'
f.width = w; f.height = h; if (/^\/(?!\/)/.test(p)) f.src = p + location.hash
