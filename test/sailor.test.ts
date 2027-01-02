// Whoever holds the tiller in the Blood view: always all there, always with a hand on it, and never in two places.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { boatMesh } from '../game/nalu/boat-mesh.js'
import { sailsFor } from '../game/nalu/sails.js'
import { joint, sailor, tillerAt } from '../game/blood/sailor.js'
import { seatOf } from '../game/deck.js'

type Pose = { sits?: number, tiller?: number, heel?: number, aboard?: boolean, time?: number }
const drawn = (pose: Pose) => { const mesh = boatMesh(); sailor(mesh, pose); return mesh as { verts: number[], radii: number[], indices: number[] } }
const points = ({ verts }: { verts: number[] }) => { const list: number[][] = []; for (let i = 0; i < verts.length; i += 10) list.push(verts.slice(i, i + 3)); return list }
const apart = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const all: Pose[] = [-1, -0.6, -0.2, 0, 0.2, 0.6, 1].flatMap((sits) => [-1, -0.4, 0, 0.4, 1].flatMap((tiller) => [-25, 0, 25].map((heel) => ({ sits, tiller, heel }))))

test('they are all there, however the boat lies, and always with the same number of points', () => {
  for (const aboard of [false, true]) {
    const n = drawn({ aboard }).verts.length
    for (const pose of all) { const { verts, indices, radii } = drawn({ ...pose, aboard }); assert.equal(verts.length, n); assert.ok(verts.every(Number.isFinite), JSON.stringify(pose)); assert.ok(Math.max(...indices) < radii.length) }
  }
})
test('a hand stays on the tiller, wherever it is', () => {
  for (const pose of all) for (const aboard of [false, true]) {
    const at = tillerAt(pose.tiller, aboard ? 0.79 : 0.7), near = points(drawn({ ...pose, aboard })).filter((p) => apart(p, at) < 0.09).length
    assert.ok(near > 60, `${JSON.stringify(pose)}: ${near} points round the tiller`)
  }
})
test('the arm that holds it is joined to the hand', () => {
  // From the cockpit the sleeve starts by your shoulder and ends at the glove, with no gap on the way.
  for (const sits of [-1, 0, 1]) for (const tiller of [-1, 0, 1]) {
    const list = points(drawn({ sits, tiller, aboard: true })), from = [sits * 0.59, 1.44, -2.55], to = tillerAt(tiller, 0.79)
    let at = from; for (let i = 0; i < 60 && apart(at, to) > 0.12; i++) { const next = list.filter((p) => apart(p, at) < 0.16).sort((a, b) => apart(a, to) - apart(b, to))[0]; assert.ok(next && apart(next, to) < apart(at, to) - 1e-4 || apart(at, to) < 0.12, `a gap at ${at.map((v) => v.toFixed(2))}`); at = next }
    assert.ok(apart(at, to) < 0.14)
  }
})
test('the tiller they hold is the one that’s drawn', () => {
  const rig = { boom: 20, side: 1, luff: 0, time: 1, fine: true }
  for (const tiller of [-1, 0, 0.5]) for (const t of [0.7, 0.79]) { const at = tillerAt(tiller, t); assert.ok(points(sailsFor({ ...rig, tiller }) as { verts: number[] }).filter((p) => apart(p, at) < 0.12).length > 6) }
})
test('crossing over on a tack goes smoothly, under the boom', () => {
  let was = points(drawn({ sits: -1, tiller: 0.5, heel: 15 }))
  for (let i = 1; i <= 80; i++) {
    const s = -1 + i / 40, now = points(drawn({ sits: s, tiller: 0.5 * Math.cos(i / 25), heel: -15 * s }))
    // The fingers change ends when the other hand takes over. The rest only moves on.
    const jumps = now.filter((p, k) => apart(p, was[k]) > 0.12).length
    assert.ok(jumps < now.length * 0.2, `${jumps} of ${now.length} points jump at ${s}`)
    assert.ok(Math.max(...now.map((p) => p[1])) < 2.3, 'their head is under the boom'); was = now
  }
})
test('and they sit on the side away from the sail', () => {
  const middle = (pose: Pose) => { const l = points(drawn(pose)); return l.reduce((a, p) => a + p[0], 0) / l.length }
  assert.ok(middle({ sits: 1 }) > 0.3); assert.ok(middle({ sits: -1 }) < -0.3)
})
test('a knee bends, and never comes apart', () => {
  const k = joint([0, 0, 0], [0.5, 0, 0], 0.4, 0.4, [0, 1, 0]); assert.ok(Math.abs(apart(k, [0, 0, 0]) - 0.4) < 1e-9 && Math.abs(apart(k, [0.5, 0, 0]) - 0.4) < 1e-9 && k[1] > 0)
})
test('there is one seat, to windward, and only a tack takes them across', () => {
  let seat = seatOf({ boom: 12 }, 0); assert.equal(seat, -1, 'the boom is to starboard, so they sit to port')
  for (const boom of [12, 4, 1, 0, -1, 1]) { seat = seatOf({ boom }, seat, 1); assert.equal(seat, -1, 'a sail that flaps in the middle moves nobody') }
  let across = 0; while (seat < 1) { const was = seat; seat = seatOf({ boom: -5 }, seat, 1 / 60); assert.ok(seat > was); across += 1 / 60 } assert.ok(across > 1 && across < 2)
})
