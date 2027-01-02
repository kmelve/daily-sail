// A drawing of the radio game, to talk about (bench/radio-stills.html).
const q = new URLSearchParams(location.search), s = q.get('s')
if (s) { const [w, h] = s.split('x'), f = document.createElement('iframe'); f.width = w; f.height = h; f.src = location.pathname + '?'; document.body.className = 'frames'; document.body.append(f) }
else {
  document.body.insertAdjacentHTML('beforeend', `<dialog id="play" data-frame="task"><header><strong>Answer a ship</strong><span id="playWay"><i style="--at:.4"></i></span><span id="playCount">2 of 5</span><button id="playClose" aria-label="Close"><svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" stroke-width="3"><path d="M2 2 18 18M18 2 2 18"/></svg></button></header>
  <h2 class="f-ask">A ship is worried, and calls you on 16. You’re the sailboat Daisy.</h2>
  <div class="f-art">${scene()}
    <ol class="air"><li><b>Pacific Larch</b>“Sailboat on my port bow, this is the cargo ship Pacific Larch. What are your intentions? Over.”</li><li class="you"><b>You</b>“Pacific Larch, this is the sailboat Daisy…”</li></ol>
    <div class="radio">${body()}
      <button class="knob" style="--x:62;--y:0;--w:62;--h:46" aria-label="Volume"></button><button class="knob" style="--x:136;--y:0;--w:62;--h:46" aria-label="Squelch"></button>
      <div class="lcd" style="--x:76;--y:73;--w:200;--h:92"><p><b>SENDING</b><i style="font-style:normal">USA · 1 W</i></p><div><strong>16</strong><span>Calling,<br>and danger</span></div></div>
      <button class="ptt" style="--x:0;--y:101;--w:60;--h:150"><span>Hold<br>to<br>talk</span></button>
      <button class="k" style="--x:76;--y:175;--w:60;--h:44" aria-label="Channel down"><span style="font-size:1.5em">▼</span></button><button class="k" style="--x:146;--y:175;--w:60;--h:44" aria-label="Channel up"><span style="font-size:1.5em">▲</span></button><button class="k hot" style="--x:216;--y:175;--w:60;--h:44">16</button>
      <button class="k" style="--x:76;--y:227;--w:95;--h:42">High or low<br>power</button><button class="cover" style="--x:181;--y:227;--w:95;--h:42">Distress</button>
    </div></div>
  <p class="f-say"></p>
  <div class="f-keys"><p class="step">You’re sending. What do you say next?</p><div class="choices one"><button>“Over.”</button><button>“I’ll turn now and pass behind you.”</button><button>“Over and out.”</button></div></div></dialog>`)
  document.getElementById('play').showModal()
}
function scene() {
  const box = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="9" fill="${c}"/>`, C = ['#e2520c', '#2f86c9', '#14784a', '#c9a06a', '#6d8a9c']; let cargo = ''
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2 + (i * 7) % 3; j++) cargo += box(66 + i * 19, 139 - j * 10, 18, C[(i * 3 + j * 2) % 5])
  return `<svg class="scene" viewBox="0 0 400 420" preserveAspectRatio="xMidYMid slice"><rect x="-600" y="-600" width="1600" height="800" fill="light-dark(#d9ebf2,#12303f)"/><path d="M-600 168Q-300 150-80 162T180 158 420 165 1000 155V200H-600Z" fill="light-dark(#b9cdd2,#1d4152)"/>
  <rect x="-600" y="180" width="1600" height="900" fill="light-dark(#8fc1da,#0e2636)"/><g stroke="light-dark(#b9dcea,#1c4358)" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M-10 204h46M90 212h70M250 205h40M330 222h60M20 236h50M200 240h70M-90 222h50M440 208h60"/></g></svg><svg class="ship" viewBox="30 88 240 100"><g>${cargo}<path d="M34 148H266L254 184H46Z" fill="#17344a"/><path d="M40 166H260L254 184H46Z" fill="#8e2f20"/><path d="M40 148V104H60V148Z" fill="#fffaf0"/><path d="M36 104H64V112H36Z" fill="#17344a"/><path d="M46 104V90H52V104Z" fill="#e2520c"/></g></svg>`
}
function body() {
  const grille = Array.from({ length: 7 }, (_, i) => `<path d="M98 ${297 + i * 15}H254" />`).join('')
  return `<svg viewBox="0 0 300 270"><path d="M222 46V-190q0-9 9-9h6q9 0 9 9V46Z" fill="#0c2030"/><path d="M216 46V18q0-5 5-5h26q5 0 5 5V46Z" fill="#17344a"/>
  <g fill="#0c2030"><path d="M66 46V12q0-6 6-6h42q6 0 6 6V46Z"/><path d="M140 46V12q0-6 6-6h42q6 0 6 6V46Z"/></g><g stroke="#3b657f" stroke-width="3">${[76, 84, 102, 110, 150, 158, 176, 184].map((x) => `<path d="M${x} 15V40"/>`).join('')}</g><path d="M93 8V28M167 8V28" stroke="#ff8a4a" stroke-width="4" stroke-linecap="round"/>
  <path d="M34 72Q34 42 64 42H262Q292 42 292 72V700H34Z" fill="#17344a"/><path d="M34 72Q34 42 64 42H262Q292 42 292 72" fill="none" stroke="#3b657f" stroke-width="3"/><path d="M285 80V700" stroke="#0c2030" stroke-width="6"/>
  <rect x="71" y="68" width="210" height="102" rx="11" fill="#0c2030"/><g stroke="#0c2030" stroke-width="6" stroke-linecap="round">${grille}</g><g fill="#e3edf3" font-size="13" font-weight="600" text-anchor="middle" font-family="Barlow,sans-serif"><text x="93" y="60">Volume</text><text x="167" y="60">Squelch</text></g></svg>`
}
