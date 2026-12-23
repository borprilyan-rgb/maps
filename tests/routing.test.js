import assert from 'node:assert/strict'
import test from 'node:test'
import { byId, floors, places, findPlaces } from '../src/mall.js'
import { route, instructions } from '../src/routing.js'

test('the directory covers all four levels and every destination has a unique ID', () => {
  assert.equal(byId.size, 52)
  assert.equal(places.length, byId.size)
  assert.equal(floors.length, 4)
  assert.equal(findPlaces('toilet', 0, 3)[0].level, 3)
  assert.equal(findPlaces('lift', 0, 1).length, 4)
  assert.equal(findPlaces('L2 cinema', 3, 0)[0].id, 'cosmo')
  assert.equal(findPlaces('sky cafe', 0, 0)[0].id, 'sky')
  assert.equal(route('nowhere', 'entry'), null)
})
test('every ordered pair connects door to door, on the correct floors, with and without step-free routing', () => {
  for (const accessible of [false, true])
    for (const a of places)
      for (const b of places) {
        const { walk, legs } = route(a.id, b.id, accessible)
        assert.ok(Number.isFinite(walk))
        const start = legs[0].points[0],
          end = legs.at(-1).points.at(-1)
        assert.deepEqual([start.level, start.x, start.z], [a.level, ...a.door])
        assert.deepEqual([end.level, end.x, end.z], [b.level, ...b.door])
        legs.forEach(({ points, level, change }, i) => {
          const length = instructions(legs[i]).reduce((sum, s) => sum + s.length, 0)
          assert.ok(Math.abs(length - legs[i].walk) < 0.00001)
          if (change) {
            assert.equal(legs[i + 1].level, change.level)
            if (accessible) assert.equal(change.kind, 'lift')
            if (change.kind === 'escalator') assert.equal(Math.abs(level - change.level), 1)
          }
          points.forEach(({ x, z }, j) => {
            if (!j) return
            const prev = points[j - 1]
            assert.ok(x === prev.x || z === prev.z)
            for (let t = 0; t <= 1; t += 0.1) {
              const u = x * t + prev.x * (1 - t),
                v = z * t + prev.z * (1 - t)
              assert.ok(Math.abs(v) < 6.01 || Math.abs(u) < 3.99)
              assert.ok(Math.hypot(u, v) > 2.94)
              assert.ok(Math.abs(v) > 2.4 || Math.abs(u) < 7 || Math.abs(u) > 14)
            }
          })
        })
      }
})
test('stairs can be avoided even when an escalator is closer', () => {
  assert.equal(route('market', 'boba').legs[0].change.kind, 'escalator')
  assert.equal(route('market', 'boba', true).legs[0].change.kind, 'lift')
  assert.deepEqual(
    route('entry', 'sky', true).legs.map((l) => l.level),
    [0, 3],
  )
})
