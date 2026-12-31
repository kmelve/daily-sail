// The picture of a lap that you send: the line you sailed, your time and the wind. Only what's in here shows. It holds no names, no crew
// and nobody else's lap, because it goes wherever the person sends it. The link to race the lap goes along in the message.
const WIDE = 1080, TALL = 1350, TAU = Math.PI * 2
const SEA = { top: '#1f6d8c', foot: '#0b2c42', wave: '#ffffff', line: '#fffaf0', mark: '#ff8a3d', ink: '#fffaf0', soft: '#b9d3de' }
const RED = { top: '#5a0c10', foot: '#0b0102', wave: '#ff5a3c', line: '#ffe9dc', mark: '#ff4a2a', ink: '#ffefe6', soft: '#d59a8c' }
const display = (size, weight = 700) => `${weight} ${size}px "Barlow Semi Condensed", system-ui, sans-serif`, text = (size, weight = 500) => `${weight} ${size}px Barlow, system-ui, sans-serif`

/** Where the lap goes: the whole line and all its marks inside a box, the wind from the top, as on the chart. */
export function fit(points, [left, top, right, bottom], most = 7) {
  const xs = points.map((p) => p.x), zs = points.map((p) => p.z), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs)
  const k = Math.min(most, (right - left) / Math.max(1, x1 - x0), (bottom - top) / Math.max(1, z1 - z0))
  return { k, X: (x) => (left + right) / 2 + (x - (x0 + x1) / 2) * k, Y: (z) => (top + bottom) / 2 - (z - (z0 + z1) / 2) * k }
}
/** track: x and z in tenths of a metre and the heading, over and over, as the game keeps it. title and time in words. red: sailed on blood. */
export function drawLap(g, { track, marks, title, time, wind, place, red = false }) {
  const c = red ? RED : SEA, line = []; for (let i = 0; i + 2 < track.length; i += 3) line.push({ x: track[i] / 10, z: track[i + 1] / 10, h: track[i + 2] })
  const sky = g.createLinearGradient(0, 0, 0, TALL); sky.addColorStop(0, c.top); sky.addColorStop(1, c.foot); g.fillStyle = sky; g.fillRect(0, 0, WIDE, TALL)
  g.lineCap = g.lineJoin = 'round'
  // Small waves, the same on every card, shorter toward the top.
  g.strokeStyle = c.wave; g.lineWidth = 3
  for (let r = 0; r < 23; r++) for (let i = 0; i < 9; i++) { const x = ((i * 137 + r * 71) % 1180) - 40, y = 40 + r * 58 + (i * 53 + r * 17) % 34, w = 16 + (i * 29 + r * 13) % 22; g.globalAlpha = 0.05 + ((i + r) % 4) * 0.02; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 8, x + w, y); g.stroke() }
  g.globalAlpha = 1
  const { X, Y } = fit([...line, ...marks], [150, 250, WIDE - 150, 850])
  // The wake first, wide and faint, and the line on top of it.
  const path = () => { g.beginPath(); for (const p of line) g.lineTo(X(p.x), Y(p.z)) }
  g.strokeStyle = c.line; g.globalAlpha = 0.14; g.lineWidth = 30; path(); g.stroke(); g.globalAlpha = 1; g.lineWidth = 8; path(); g.stroke()
  const from = line[0], end = line.at(-1)
  if (from) { g.fillStyle = c.foot; g.strokeStyle = c.line; g.lineWidth = 6; g.beginPath(); g.arc(X(from.x), Y(from.z), 13, 0, TAU); g.fill(); g.stroke() }
  for (const [i, m] of marks.entries()) {
    const x = X(m.x), y = Y(m.z); g.fillStyle = c.mark; g.strokeStyle = c.foot; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 25, 0, TAU); g.fill(); g.stroke()
    g.fillStyle = '#23120a'; g.font = display(31); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), x, y + 2)
  }
  // Your boat, where she finished, with her sail out on the side away from the wind.
  if (end) {
    const lee = Math.sin(end.h * Math.PI / 180) > 0 ? 1 : -1
    g.save(); g.translate(X(end.x), Y(end.z)); g.rotate(end.h * Math.PI / 180)
    g.fillStyle = c.line; g.strokeStyle = c.foot; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(22, -14, 20, 18, 12, 34); g.lineTo(-12, 34); g.bezierCurveTo(-20, 18, -22, -14, 0, -40); g.fill(); g.stroke()
    g.strokeStyle = c.mark; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(-lee * 16, 6, -lee * 14, 28); g.stroke(); g.restore()
  }
  // The wind, blowing down the picture.
  g.textBaseline = 'alphabetic'; g.strokeStyle = c.ink; g.lineWidth = 8; g.beginPath(); g.moveTo(92, 66); g.lineTo(92, 138); g.moveTo(68, 113); g.lineTo(92, 139); g.lineTo(116, 113); g.stroke()
  g.textAlign = 'left'; g.fillStyle = c.ink; g.font = text(42, 600); g.fillText(wind, 142, 116)
  g.textAlign = 'right'; g.font = display(48); g.fillText('Daily sail', WIDE - 72, 118)
  g.textAlign = 'left'; g.fillStyle = c.soft; within(g, title, 72, 952, WIDE - 144, (s) => text(s, 600), 44)
  g.fillStyle = c.ink; g.font = display(250); g.fillText(time, 62, 1158)
  within(g, 'Can you beat it?', 72, 1238, WIDE - 144, (s) => display(s, 600), 58)
  g.fillStyle = c.soft; within(g, place, 72, 1294, WIDE - 144, (s) => text(s), 34)
}
function within(g, words, x, y, most, font, size) { do g.font = font(size); while (g.measureText(words).width > most && --size > 16); g.fillText(words, x, y) }
/** As a file to send. */
export async function lapFile(lap, name = 'daily-sail-lap.png') {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = TALL
  await Promise.all(['700 40px "Barlow Semi Condensed"', '600 40px "Barlow Semi Condensed"', '600 40px Barlow', '500 40px Barlow'].map((f) => document.fonts?.load?.(f))).catch(() => {})
  drawLap(canvas.getContext('2d'), lap)
  const blob = await new Promise((done) => canvas.toBlob(done, 'image/png')); canvas.width = canvas.height = 0
  return blob && new File([blob], name, { type: 'image/png' })
}
