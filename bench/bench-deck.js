// Stands in for the 3D view in a browser that can't draw it (?check=water). It paints flat color on the very canvas the
// real one uses, so everything around it can be tested: loading, showing, sailing, falling back.
export async function createDeck(canvas) {
  await new Promise((r) => setTimeout(r, 400))
  const g = canvas.getContext('2d')
  return {
    helm: false, look: { yaw: 0, pitch: 0 }, restart() {}, settle() {}, dispose() {}, pace: () => true, due: () => true,
    async tune(view) { this.draw(view()) },
    spot: () => null,   // nothing out there is drawn, so nothing gets a tag
    draw({ boat, insetTop = 0, insetBottom = 0 }) {
      const w = canvas.clientWidth, h = canvas.clientHeight, y = (insetTop + h - insetBottom) / 2
      canvas.width = w; canvas.height = h
      g.fillStyle = '#8fb3cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#12506b'; g.fillRect(0, h * 0.35, w, h)
      g.translate(w / 2 - this.look.yaw * w / 90, y); g.rotate(boat.h * Math.PI / 180); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(0, -40); g.lineTo(16, 34); g.lineTo(-16, 34); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = '600 15px sans-serif'; g.fillText(this.helm ? 'From the cockpit' : 'From behind', w / 2 - 50, h * 0.35 + 24)
    },
    blank: () => !canvas.clientWidth || !canvas.clientHeight || getComputedStyle(canvas).visibility !== 'visible' ? 'the picture has no room on the page' : '',
    stats: () => ({ lines: canvas.height, screen: canvas.height, fps: 60, mean: 16, tuned: null, steps: [] }),
  }
}
