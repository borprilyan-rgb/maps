import test from 'node:test'
import assert from 'node:assert/strict'

// Each test file runs in its own Node process, just as each mall loads in its own document.
globalThis.location = { search: '?mall=solo' }
const { places, byId, levels, floors, findPlaces, homeFloor } = await import('../src/mall.js')
const { route, instructions } = await import('../src/routing.js')

test('the Solo Baru directory and level codes match the modeled locations', () => {
  assert.deepEqual(
    floors.map((f) => f.code),
    ['LG', 'GF', 'FF', 'SF'],
  )
  assert.equal(homeFloor, byId.get('entry').level)
  assert.equal(places.length, 65)
  assert.equal(places.filter((p) => p.unit).length, 49)
  assert.equal(places.length, byId.size)
  assert.equal(findPlaces('FF Garmin', 0, 1)[0].unit, '1-0220')
  assert.equal(findPlaces('LG-0010', 0, 2)[0].id, 'lotte-mart')
  assert.equal(byId.has('sky'), false)
  assert.equal(route('entry', 'sky'), null)
})

test('every Solo Baru route reaches its destination and avoids all shop interiors', () => {
  const checked = new Set()
  for (const accessible of [false, true])
    for (const a of places)
      for (const b of places) {
        const { legs, walk } = route(a.id, b.id, accessible)
        assert.ok(Number.isFinite(walk))
        const start = legs[0].points[0],
          end = legs.at(-1).points.at(-1)
        assert.deepEqual([start.level, start.x, start.z], [a.level, ...a.door])
        assert.deepEqual([end.level, end.x, end.z], [b.level, ...b.door])
        for (const leg of legs) {
          if (leg.change) {
            if (accessible) assert.equal(leg.change.kind, 'lift')
            if (leg.change.kind === 'escalator') assert.equal(Math.abs(leg.level - leg.change.level), 1)
          }
          const distance = instructions(leg).reduce((sum, s) => sum + s.length, 0)
          assert.ok(Math.abs(distance - leg.walk) < 1e-6)
          for (let j = 1; j < leg.points.length; j++) {
            const p = leg.points[j - 1],
              q = leg.points[j],
              key = p.id + '>' + q.id
            if (checked.has(key)) continue
            checked.add(key)
            assert.ok(p.x === q.x || p.z === q.z, 'Non-axial segment ' + key)
            for (const shop of levels[leg.level].filter((s) => s.unit)) {
              const [left, back, right, front] = shop.bounds
              assert.ok(
                Math.max(p.x, q.x) <= left ||
                  Math.min(p.x, q.x) >= right ||
                  Math.max(p.z, q.z) <= back ||
                  Math.min(p.z, q.z) >= front,
                key + ' crosses ' + shop.id,
              )
            }
          }
        }
      }
})
test('the east court offers an escalator and an alternative lift route', () => {
  assert.equal(route('gramedia', 'funworld').legs[0].change.kind, 'escalator')
  assert.equal(route('gramedia', 'funworld', true).legs[0].change.kind, 'lift')
})
