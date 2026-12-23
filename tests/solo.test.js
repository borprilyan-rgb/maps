import test from 'node:test'
import assert from 'node:assert/strict'
import { mapLanguage, indonesian } from '../src/language.js'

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

test('language preference and bilingual lookup use the same place IDs', () => {
  assert.equal(mapLanguage(null, 'id-ID'), 'id')
  assert.equal(mapLanguage('en', 'id-ID'), 'en')
  assert.equal(mapLanguage('id', 'en-US'), 'id')
  assert.equal(mapLanguage('unknown', 'en-US'), 'en')
  for (const [query, expected] of [
    ['bioskop', 'cinema-xxi'],
    ['pintu masuk', 'entry'],
    ['parkir', 'parking'],
    ['eskalator lantai 2', 'escalator-3'],
    ['toilet lantai dasar', 'wc-1'],
    ['kamar kecil LG', 'wc-0'],
    ['sepatu lantai 1', 'skechers'],
    ['lift lantai bawah', 'lift-0'],
    ['buku', 'gramedia'],
    ['coffee GF', 'starbucks'],
  ]) {
    assert.equal(findPlaces(query, 0, 1)[0]?.id, expected, query)
  }
  assert.deepEqual(findPlaces('bioskop lantai 1', 0, 1), [])
  assert.equal(findPlaces('lantai 1', 0, 1).length, levels[2].length)
  assert.equal(findPlaces('lantai 2', 0, 1).length, levels[3].length)
  for (const p of places.filter((p) => p.unit)) assert.equal(indonesian(p.name), p.name)
  const journey = route('entry', 'cinema-xxi', true)
  const steps = journey.legs.flatMap((leg) => instructions(leg, indonesian))
  assert.equal(steps[0].action, 'Ke arah utara')
  assert.equal(steps[1].action, 'Belok kiri (barat)')
  assert.equal(steps[2].action, 'Belok kiri (selatan)')
  assert.equal(steps.at(-1).cue, ' menuju Cinema XXI')
  assert.ok(steps.every((s) => /^(Ke arah|Belok|Putar balik)/.test(s.action)))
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
