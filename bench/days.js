// The daily course for three weeks from the day it starts to change, with a link to sail each one.
import { makeCourse, parFor, airWord, NEW_DAYS } from './sim.js'
import { spotFor, blocked } from './geo.js'
const list = document.getElementById('list'), t0 = Date.parse(NEW_DAYS)
for (let i = 0; i < 21; i++) {
  const day = new Date(t0 + i * 864e5).toISOString().slice(0, 10), c = makeCourse(day); c.spot = spotFor(c.key, c.from); c.blocked = (x, z) => blocked(c.spot, x, z)
  const par = parFor(c), a = document.createElement('a'), b = document.createElement('b'), s = document.createElement('small'); a.href = `./?day=${day}`
  b.textContent = `${new Date(day + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}: ${c.title}`
  s.textContent = `${airWord(c.wind.speed)}, ${c.wind.speed} knots. Time to beat ${Math.floor(par / 60)}:${String(par % 60).padStart(2, '0')}. ${c.goal}`; a.append(b, s); list.append(a)
}
