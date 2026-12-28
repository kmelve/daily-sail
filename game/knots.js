// Knots as lines in space. Each is a list of points [x, y] or [x, y, z], y up.
// Free knots give their crossings in order along the rope: o passes over, u under.
// Knots round an object give a depth at every point; the object sits at depth 0.
// steps: how far the rope runs, what to do, and for the harder round a right and a wrong move.

const mirror = (points) => points.map(([x, y]) => [-x, y])
const BEND = [[-8, 0.7], [-4.5, 0.7], [-2.3, 0.62], [0, 1.1], [1.6, 1.6], [2.7, 1.1], [3.05, 0], [2.7, -1.1], [1.6, -1.6], [0, -1.1], [-2.3, -0.62], [-4.5, -0.7], [-6.5, -0.75]]

export const KNOTS = {
  eight: {
    name: 'Figure eight', job: 'Stop a sheet from running out through its block', box: [-4, -7, 5, 5],
    why: 'It’s the stopper at the end of a sheet or halyard. Bulky, and easy to untie.',
    ropes: [[[0, -7.5], [0, -4.2], [0.1, -1.3], [1.5, 0.9], [1.3, 3], [-0.2, 3.8], [-1.7, 2.8], [-1.3, 0.8], [0.4, -1.5], [1.6, -2.7], [0.7, -3.7], [-0.9, -3.6], [-2.4, -2.2], [-2.7, 0], [-1.7, 1.7], [0, 2.3], [1.5, 2.5], [3, 3.1], [4.2, 3.8]]],
    pass: ['ouououou'], from: 1,
    steps: [
      { to: 8.6, say: 'Make a loop. The end crosses over the long part.' },
      { to: 12.5, say: 'Go round behind the long part.', pick: ['Round behind the long part', 'Straight into the loop'] },
      { to: 18, say: 'Now down through the loop.', pick: ['Down through the loop', 'Past the loop, outside it'] },
    ],
  },
  bowline: {
    name: 'Bowline', job: 'Tie the jibsheet to the corner of the jib', box: [-4.4, -8, 4.4, 7],
    why: 'It makes a loop that won’t slip and still comes undone after a hard pull.',
    ropes: [[[0, 7.6], [0, 5], [0, 2.9], [0.5, 1.6], [1.4, 0.3], [0.8, -1.2], [-0.8, -1.2], [-1.4, 0.3], [-0.5, 1.6], [0.9, 2.6], [2.4, 1.7], [2.8, -1], [3, -4.4], [0, -7.2], [-3, -4.4], [-1.7, -2.4], [-0.45, -0.9], [-0.35, 0.5], [-1, 2.2], [-1, 3.7], [0, 4.5], [1.05, 3.7], [1.05, 2.3], [0.5, 0.7], [0.4, -1.2], [0.35, -2.8], [0.5, -4.1]]],
    pass: ['ouuoououuouoou'], from: 1.5,
    steps: [
      { to: 9.8, say: 'Twist a small loop, with the end on top.', pick: ['A small loop, end on top', 'A small loop, end underneath'] },
      { to: 15, say: 'Swing the end round. This big loop is the one you keep.' },
      { to: 18, say: 'Come up through the small loop.', pick: ['Up through the small loop', 'Down through the small loop'] },
      { to: 21.4, say: 'Round behind the long part.', pick: ['Round behind the long part', 'Across the front of the long part'] },
      { to: 26, say: 'And back down through the small loop.', pick: ['Back down through the small loop', 'Down outside the small loop'] },
    ],
  },
  cleat: {
    name: 'Cleat hitch', job: 'Secure a dock line to a horn cleat', box: [-5.4, -3.8, 4.9, 3.4], thing: 'cleat', fat: 0.52,
    why: 'The turn round the base takes the load, so your hand doesn’t have to.',
    ropes: [[[-8, -4.6, -1], [-4.4, -2.7, -1], [-1.6, -1.15, -1], [0.8, -0.95, -1], [2, 0, -1], [0.8, 0.95, -1], [-0.8, 0.95, -1], [-2, 0, -1], [-1.5, -0.95, -0.2], [-0.2, 0.15, 1], [1.6, 1.2, 0.7], [2.75, 0.2, -0.9], [1.9, -1.15, 0.7], [-0.1, 0, 2], [-1.9, 1.15, 0.7], [-2.95, 0.1, -0.9], [-2.2, -1.5, 0.8], [0.35, -0.35, 3.2], [2.3, 1, 1.4], [3.4, 0.1, -0.9], [2.6, -0.75, 1.4], [0.35, 0.5, 2.5], [-1.4, 1.6, 2], [-2.7, 2.5, 1.5]]],
    from: 1,
    steps: [
      { to: 8, say: 'A full turn round the base, under both horns.', pick: ['A full turn round the base', 'Straight across the top'] },
      { to: 11.4, say: 'Up and diagonally across the top.' },
      { to: 15.4, say: 'Back across the other way, so it makes an X.', pick: ['Back across, to make an X', 'Round the base again'] },
      { to: 23, say: 'Across once more, and tuck the end under itself.', pick: ['Across, and tuck the end under itself', 'Across, and leave the end on top'] },
    ],
  },
  round: {
    name: 'Round turn and two half hitches', job: 'Tie up to a ring or a rail while the line is pulling', box: [-4, -6, 4.4, 6], thing: 'rail',
    why: 'You can tie it with a load on the line, and it doesn’t shake loose.',
    ropes: [[[0, -7.5, 0.5], [0, -4, 0.5], [0, 0, 0.5], [0, 2.4, 0.9], [-0.05, 3.9, 1.2], [0.25, 4.95, 0], [0.65, 3.9, -1.2], [0.95, 2.85, 0], [1.2, 3.9, 1.2], [1.55, 4.95, 0], [1.95, 3.9, -1.2], [2.05, 2.5, 0], [1.85, 1.5, 0.6], [1, 0.85, 1.2], [0, 0.6, 1.5], [-0.95, 0.9, 0.3], [-0.8, 1.5, -0.5], [0, 1.65, -0.7], [0.75, 1.45, 0.9], [1.25, 0.6, 1.9], [1.2, -0.6, 1.5], [0.7, -1.2, 1.4], [0, -1.35, 1.5], [-0.95, -1.1, 0.3], [-0.8, -0.5, -0.5], [0, -0.3, -0.7], [0.7, -0.35, 0.9], [1.4, -0.55, 2.2], [2.6, -1, 1.5], [3.8, -1.5, 1]]],
    from: 3,
    steps: [
      { to: 11, say: 'Take a full turn, so the line goes over the rail twice.', pick: ['Over the rail twice', 'Over the rail once'] },
      { to: 19.4, say: 'Round the long part, and out through the gap. That’s one half hitch.', pick: ['Round the long part, out through the gap', 'Round the rail again'] },
      { to: 29, say: 'The same again, just below.', pick: ['The same way round again', 'The other way round this time'] },
    ],
  },
  clove: {
    name: 'Clove hitch', job: 'Hang a fender for a few minutes', box: [-4.6, -4.2, 5, 4.2], thing: 'post',
    why: 'Quick to tie, but it works loose when the pull comes and goes. For short stops only.',
    ropes: [[[-8, -1, 0.6], [-4, -0.95, 0.8], [-1.6, -0.75, 1], [0, -0.65, 1], [1.5, -0.8, 0.8], [2.05, -1.3, 0], [1.2, -1.9, -1], [0, -2.2, -1], [-1.2, -2.4, -1], [-2.05, -2.2, 0], [-1.4, -1.5, 1.6], [0, 0, 2.2], [1.4, 1.5, 1.6], [2.05, 2.1, 0], [1.2, 2.3, -1], [-1.2, 1.9, -1], [-2.05, 1.2, 0], [-1.4, 0.75, 0.9], [0, 0.65, 1], [1.6, 0.8, 1], [4, 1, 0.8], [5.6, 1.1, 0.6]]],
    from: 1.5,
    steps: [
      { to: 9, say: 'Across the front and round the back.' },
      { to: 13.4, say: 'Up, crossing over the first turn.', pick: ['Up, crossing over the first turn', 'Up, crossing under the first turn'] },
      { to: 16.4, say: 'Round the back again.' },
      { to: 21, say: 'Tuck the end under the turn you just made.', pick: ['Under the turn you just made', 'Over the turn you just made'] },
    ],
  },
  square: {
    name: 'Square knot', job: 'Tie a rolled sail to the boom with one short line', box: [-5.4, -3, 5.4, 3],
    why: 'The same knot as left over right, then right over left. Also called a reef knot. Never use it to join two lines that carry a load.',
    ropes: [BEND, mirror(BEND)], pass: ['uouuou', 'ouoouo'], from: 1,
    steps: [
      { to: 3.4, say: 'Come up through the bend in the other end.' },
      { to: 8.4, say: 'Go round behind both its parts.', pick: ['Round behind both parts', 'Back between the two parts'] },
      { to: 12, say: 'Go back down, right beside your own long part.', pick: ['Back down beside your own long part', 'Over the top, away from your long part'] },
    ],
  },
  // Only for spotting: a stopper that jams, and the square knot gone wrong.
  overhand: {
    name: 'Overhand knot', job: null, box: [-4.9, -6.6, 4.3, 5], why: 'The one everybody knows. As a stopper it jams, so sailors tie a figure eight.',
    ropes: [[[0, -7.5], [0, -4.2], [0, -1.6], [1.5, 0.6], [1.2, 2.6], [-0.2, 3.2], [-1.5, 2.4], [-1.3, 0.4], [0.2, -1.4], [2.1, -2], [3, -0.4], [2, 1.1], [0, 1.5], [-1.7, 2], [-3.2, 3.2], [-4, 4]]],
    pass: ['uououo'],
  },
  granny: {
    name: 'Granny knot', job: null, box: [-5.4, -3, 5.4, 3], why: 'A square knot gone wrong. The second half goes the same way as the first, so it slips.',
    ropes: [BEND, mirror(BEND)], pass: ['uououo', 'ououou'],
  },
}

const PER = 14 // samples between two points
const spline = (points) => {
  const at = (i) => points[Math.max(0, Math.min(points.length - 1, i))], out = []
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    for (let j = 0; j < PER; j++) {
      const t = j / PER, m = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
      out.push([m(0), m(1), b.length > 2 ? b[2] + (c[2] - b[2]) * t : 0])
    }
  }
  out.push([...at(points.length - 1), 0].slice(0, 3))
  return out
}
export function crossings(lines) {
  const hits = []
  for (let r = 0; r < lines.length; r++) for (let q = r; q < lines.length; q++)
    for (let i = 0; i < lines[r].length - 1; i++) for (let j = q === r ? i + 4 : 0; j < lines[q].length - 1; j++) {
      const [a, b, c, d] = [lines[r][i], lines[r][i + 1], lines[q][j], lines[q][j + 1]]
      const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], den = ux * vy - uy * vx
      if (!den) continue
      const s = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / den, t = ((c[0] - a[0]) * uy - (c[1] - a[1]) * ux) / den
      if (s >= 0 && s < 1 && t >= 0 && t < 1) hits.push([[r, i + s], [q, j + t]])
    }
  return hits
}
const built = new Map()
export function build(key) {
  if (built.has(key)) return built.get(key)
  const knot = KNOTS[key], lines = knot.ropes.map(spline)
  if (knot.pass) {
    const stops = lines.map(() => [])
    crossings(lines).forEach((pair, n) => pair.forEach(([r, at]) => stops[r].push({ at, n })))
    lines.forEach((line, r) => {
      stops[r].sort((a, b) => a.at - b.at)
      const marks = [{ at: 0, z: 0 }, ...stops[r].map((s, i) => ({ at: s.at, z: knot.pass[r][i] === 'o' ? 1 : -1 })), { at: line.length - 1, z: 0 }]
      let k = 0
      line.forEach((p, i) => {
        while (k < marks.length - 2 && marks[k + 1].at < i) k++
        const a = marks[k], b = marks[k + 1], t = Math.max(0, Math.min(1, (i - a.at) / (b.at - a.at || 1)))
        p[2] = a.z + (b.z - a.z) * t * t * (3 - 2 * t)
      })
    })
  }
  const made = { ...knot, lines, step: (n) => n * PER }
  built.set(key, made)
  return made
}

// upto: how much of the first rope is tied, in samples. guide: show the way ahead to there, with a handle on the end.
// upright: let a wide knot stand on its end where the space is tall.
export function drawKnot(canvas, key, pal, { upto = Infinity, guide = 0, turn = 0, upright = false } = {}) {
  const knot = build(key), ratio = Math.min(3, globalThis.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight, g = canvas.getContext('2d')
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio) }
  const [x0, y0, x1, y1] = knot.box
  if (upright && !knot.thing && x1 - x0 > y1 - y0 && h > w) turn += Math.PI / 2
  const ca = Math.cos(turn), sa = Math.sin(turn), mx = (x0 + x1) / 2, my = (y0 + y1) / 2
  const wide = Math.abs((x1 - x0) * ca) + Math.abs((y1 - y0) * sa), tall = Math.abs((x1 - x0) * sa) + Math.abs((y1 - y0) * ca), k = Math.min(w / wide, h / tall)
  const P = ([x, y]) => { const a = x - mx, b = y - my; return [w / 2 + (a * ca - b * sa) * k, h / 2 - (a * sa + b * ca) * k] }
  g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h)
  const fat = (knot.fat ?? 0.62) * k, runs = [], LAY = 0.36
  // Cut each rope where its depth changes, then paint the pieces from the bottom up.
  knot.lines.forEach((line, r) => {
    const end = r === 0 ? Math.min(line.length - 1, upto) : line.length - 1
    let run = null, far = 0
    for (let i = 0; i < end; i++) {
      const a = line[i], b = line[i + 1], t = Math.min(1, end - i), tip = r === 0 && i >= end - 5, level = Math.floor((a[2] + b[2]) * (knot.pass ? 0.5 : 1))
      if (!run || run.level !== level || run.tip !== tip) runs.push(run = { level, tip, r, points: [P(a)], lay: [], under: (a[2] + b[2]) / 2 < 0 })
      run.points.push(P([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]))
      const long = Math.hypot(b[0] - a[0], b[1] - a[1])
      for (let n = Math.ceil(far / LAY); n * LAY < far + long * t; n++) { const q = (n * LAY - far) / long; run.lay.push([P([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]), P(a), P(b)]) }
      far += long
    }
  })
  runs.sort((a, b) => a.level - b.level)
  g.lineJoin = 'round'
  const along = (points, width, color, over = 0, dx = 0, dy = 0) => {
    const out = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a[0] - (b[0] - a[0]) / d * over + dx, a[1] - (b[1] - a[1]) / d * over + dy] }
    g.lineWidth = width; g.strokeStyle = color; g.beginPath(); g.moveTo(...out(points[0], points[1]))
    for (const p of points.slice(1, -1)) g.lineTo(p[0] + dx, p[1] + dy)
    g.lineTo(...out(points.at(-1), points.at(-2))); g.stroke()
  }
  g.lineCap = 'butt'
  let placed = !knot.thing
  const body = fat - Math.max(2, fat * 0.12), lap = fat * 0.09   // pieces overlap a little, so no seam shows where a rope bends
  for (const run of runs) {
    if (!placed && !run.under) { thing(g, knot.thing, P, k, pal); placed = true }
    // A shadow on whatever lies beneath, and only there.
    g.globalCompositeOperation = 'source-atop'
    along(run.points, fat * 1.62, 'rgb(12 24 36/.22)', 0, fat * 0.05, fat * 0.08); along(run.points, fat * 1.32, 'rgb(12 24 36/.42)')
    g.globalCompositeOperation = 'source-over'
    along(run.points, fat, pal.ink, lap)
    along(run.points, body, run.tip ? pal.mark : run.r ? pal.ropeb : pal.rope, lap + 1)
    along(run.points, body, 'rgb(30 20 0/.2)', 0); along(run.points, body * 0.76, run.tip ? pal.mark : run.r ? pal.ropeb : pal.rope, lap + 1)
    if (!run.tip) {
      // The lay: strands that wind round the rope, each a small leaning curve from edge to edge.
      g.lineWidth = Math.max(1, fat * 0.075); g.strokeStyle = pal.lay; g.globalAlpha = 0.9; g.beginPath()
      for (const [m, a, b] of run.lay) {
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, q = body * 0.49, s = body * 0.36
        const at = (side, ahead) => [m[0] - uy * side + ux * ahead, m[1] + ux * side + uy * ahead]
        g.moveTo(...at(-q, -s)); g.bezierCurveTo(...at(-q * 0.35, -s * 0.75), ...at(q * 0.35, s * 0.75), ...at(q, s))
      }
      g.stroke(); g.globalAlpha = 1
    }
    along(run.points, body * 0.2, 'rgb(255 255 255/.38)', 0, -body * 0.13, -body * 0.17)
  }
  if (!placed) thing(g, knot.thing, P, k, pal)
  const line = knot.lines[0], last = Math.max(0, Math.min(line.length - 1, Math.round(Math.min(upto, line.length - 1)))), end = P(line[last])
  if (guide) {
    // Where to go next: dots along the way, and a handle that a thumb can find.
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'
    for (const [color, width] of [[pal.panel, fat * 0.46], [pal.wind, fat * 0.3]]) {
      g.setLineDash([0.1, fat * 0.72]); g.lineWidth = width; g.strokeStyle = color; g.beginPath()
      for (let i = last; i <= Math.min(line.length - 1, guide); i++) g.lineTo(...P(line[i]))
      g.stroke()
    }
    g.setLineDash([])
    const R = Math.max(19, fat * 0.72)
    g.beginPath(); g.arc(...end, R + 5, 0, 7); g.globalAlpha = 0.28; g.fillStyle = pal.mark; g.fill(); g.globalAlpha = 1
    g.beginPath(); g.arc(...end, R, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = pal.panel; g.stroke()
    // The arrow on it points the way.
    const p = P(line[Math.min(line.length - 1, last + 6)]), a = Math.atan2(p[1] - end[1], p[0] - end[0])
    g.translate(...end); g.rotate(a); g.lineWidth = R * 0.2; g.beginPath(); g.moveTo(-R * 0.42, 0); g.lineTo(R * 0.46, 0); g.moveTo(R * 0.1, -R * 0.36); g.lineTo(R * 0.46, 0); g.lineTo(R * 0.1, R * 0.36); g.stroke()
    g.restore()
  }
  return { end, at: (n) => P(line[Math.max(0, Math.min(line.length - 1, Math.round(n)))]), fat, length: line.length - 1 }
}

function thing(g, kind, P, k, pal) {
  g.save(); g.fillStyle = pal.wood; g.strokeStyle = pal.ink; g.lineWidth = Math.max(1.5, k * 0.07); g.lineJoin = 'round'
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const box = (x0, y0, x1, y1, r, upright) => {
    const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(P); g.beginPath(); g.moveTo(...mid(c[0], c[1])); for (const n of [1, 2, 3, 0]) g.arcTo(...c[n], ...c[(n + 1) % 4], r * k); g.closePath(); g.fill()
    const [p, q] = upright ? [P([x0, y0]), P([x1, y0])] : [P([x0, y1]), P([x0, y0])], round = g.createLinearGradient(...p, ...q)
    for (const [at, color] of [[0, 'rgb(20 14 6/.28)'], [0.28, 'rgb(255 255 255/.3)'], [0.6, 'rgb(20 14 6/.04)'], [1, 'rgb(20 14 6/.42)']]) round.addColorStop(at, color)
    const was = g.fillStyle; g.fillStyle = round; g.fill(); g.fillStyle = was; g.stroke()
  }
  if (kind === 'post') box(-1.35, -12, 1.35, 12, 0.1, true)
  if (kind === 'rail') box(-12, 3.25, 12, 4.55, 0.1)
  if (kind === 'cleat') { g.fillStyle = pal.steel; box(-1.1, -0.62, 1.1, 0.62, 0.3); box(-4.3, -0.34, 4.3, 0.34, 0.33) }
  g.restore()
}
