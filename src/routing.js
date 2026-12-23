import { levels, byId, floors, isSolo } from './mall.js'
import { addArcade } from './solo.js'
import { english } from './language.js'

// Each edge follows a public aisle or an explicit vertical connection.
const nodes = new Map()
function node(id, level, x, z) {
  nodes.set(id, { id, level, x, z, edges: [] })
  return id
}
function connect(a, b, kind = 'walk', cost) {
  const u = nodes.get(a),
    v = nodes.get(b)
  cost ??= Math.hypot(u.x - v.x, u.z - v.z)
  u.edges.push({ to: b, kind, cost })
  v.edges.push({ to: a, kind, cost })
}
function addPlaza(places, l) {
  const aisle = (x, z) => [l, x, z].join('/')
  const xs = [-16, -8, -5, 0, 5, 8, 16]
  for (const z of [-4.5, 4.5]) {
    xs.forEach((x, i) => {
      node(aisle(x, z), l, x, z)
      if (i) connect(aisle(xs[i - 1], z), aisle(x, z))
    })
  }
  for (const x of [-16, -5, 5, 16]) {
    node(aisle(x, 0), l, x, 0)
    for (const z of [-4.5, 4.5]) connect(aisle(x, 0), aisle(x, z))
  }
  for (const place of places) {
    const [x, z] = place.door
    node(place.id, l, x, z)
    connect(place.id, aisle(z === 0 ? Math.sign(x) * 16 : x, Math.sign(z) * 4.5))
  }
}

levels.forEach((places, l) => {
  if (isSolo) addArcade(l, places, node, connect)
  else addPlaza(places, l)
  // Taking the elevator has a fixed waiting cost. A single ride can skip levels.
  for (let lower = 0; lower < l; lower++)
    connect('lift-' + lower, 'lift-' + l, 'lift', 10 + 4 * (l - lower))
  if (l) connect('escalator-' + (l - 1), 'escalator-' + l, 'escalator', 9)
})

export function route(from, to, stepFree = false) {
  if (!byId.has(from) || !byId.has(to)) return null
  const target = nodes.get(to)
  const distance = new Map([[from, 0]]),
    prev = new Map(),
    open = new Set([from])
  const priority = (id) => {
    const n = nodes.get(id)
    return distance.get(id) + Math.hypot(n.x - target.x, n.z - target.z)
  }
  while (open.size) {
    let id
    for (const key of open) if (!id || priority(key) < priority(id)) id = key
    if (id === to) break
    open.delete(id)
    for (const edge of nodes.get(id).edges) {
      if (stepFree && edge.kind === 'escalator') continue
      const cost = distance.get(id) + edge.cost
      if (cost >= (distance.get(edge.to) ?? Infinity)) continue
      distance.set(edge.to, cost)
      prev.set(edge.to, { id, kind: edge.kind })
      open.add(edge.to)
    }
  }
  if (!distance.has(to)) return null
  const path = []
  let id = to
  while (id) {
    const { level, x, z } = nodes.get(id)
    path.unshift({ id, level, x, z, via: prev.get(id)?.kind })
    id = prev.get(id)?.id
  }
  const legs = []
  for (const point of path) {
    const last = legs.at(-1)
    if (!last || last.level !== point.level) {
      if (last) last.change = { kind: point.via, level: point.level }
      legs.push({ level: point.level, points: [point], walk: 0 })
    } else {
      const a = last.points.at(-1)
      last.walk += Math.hypot(a.x - point.x, a.z - point.z)
      if (point.x !== a.x || point.z !== a.z) last.points.push(point)
      else if (byId.has(point.id)) last.points[last.points.length - 1] = point
    }
  }
  return {
    legs,
    walk: legs.reduce((sum, leg) => sum + leg.walk, 0),
    from: byId.get(from),
    to: byId.get(to),
  }
}

// Collapse intermediate graph nodes on the same straight aisle into one cue.
export function instructions(leg, t = english) {
  const segments = []
  for (let i = 1; i < leg.points.length; i++) {
    const a = leg.points[i - 1],
      b = leg.points[i]
    const x = Math.sign(b.x - a.x),
      z = Math.sign(b.z - a.z)
    const last = segments.at(-1)
    if (last && last.x === x && last.z === z) last.end = b
    else segments.push({ x, z, start: a, end: b })
  }
  return segments.map(({ x, z, start, end }, i) => {
    const previous = segments[i - 1]
    const length = Math.hypot(end.x - start.x, end.z - start.z)
    const direction = x > 0 ? 'east' : x < 0 ? 'west' : z > 0 ? 'south' : 'north'
    const turn = previous && previous.x * z - previous.z * x
    const action =
      i === 0 ? 'Head ' + direction : turn > 0 ? 'Turn right' : turn < 0 ? 'Turn left' : 'Turn around'
    const destination = byId.get(end.id)
    const landmark = levels[leg.level].find(
      (p) => p.unit && p.x === end.x && Math.sign(p.z) === Math.sign(end.z),
    )
    let cue = ''
    if (destination) cue = ' ' + t('to') + ' ' + t(destination.name)
    else if (isSolo) {
      const near = levels[leg.level]
        .filter((p) => p.unit)
        .map((p) => ({ name: p.name, d: Math.hypot(end.x - p.door[0], end.z - p.door[1]) }))
        .sort((a, b) => a.d - b.d)[0]
      if (near?.d < 3.6) cue = ' ' + t('near') + ' ' + near.name
      else if (Math.abs(end.x) >= 8) cue = ' ' + t(end.x < 0 ? 'at the west court' : 'at the east court')
      else cue = ' ' + t('along the arcade')
    } else if (landmark) cue = ' to the aisle by ' + landmark.name
    else if (!end.x) cue = ' toward the ' + floors[leg.level].landmark.toLowerCase()
    // Several corners can share a landmark. Include the map bearing to distinguish them.
    const bearing = isSolo && previous && !destination ? ' (' + t(direction) + ')' : ''
    return { action: t(action) + bearing, length, cue }
  })
}
