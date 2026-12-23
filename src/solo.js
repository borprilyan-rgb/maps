// Schematic adaptation of Pranata & Astuti (2025), figures 6–9, CC BY 4.0.
// See README for sources. Local coordinates are illustrative, not surveyed metres.
// Tenant floor and unit references come from the public mall directory.
// Positions, door sides, amenities and vertical connectors are design estimates.
export function deckOutline(level) {
  const sides =
    level === 0
      ? [
          [-18, 12.85],
          [16, 12.85],
          [17, 7],
        ]
      : level === 3
        ? [
            [-15.2, 11.7],
            [15.2, 11.7],
            [16.8, 8],
          ]
        : [
            [-16.2, 12.8],
            [16.2, 12.8],
            [16.8, 7],
          ]
  return [
    [-21.9, -10],
    [-20.5, -12.55],
    [19.8, -12.55],
    [21.7, -10],
    [21.7, 2.75],
    [20, 6.55],
    ...sides.slice().reverse(),
    [-17.1, 7],
    [-20.3, 6.8],
    [-21.9, 3.6],
  ]
}
export const soloFloors = [
  { code: 'LG', name: 'Lower Ground', landmark: 'East court', color: '#3aa888' },
  { code: 'GF', name: 'Ground Floor', landmark: 'Main arcade', color: '#5683d9' },
  { code: 'FF', name: 'First Floor', landmark: 'South gallery', color: '#be6caa' },
  { code: 'SF', name: 'Second Floor', landmark: 'FoodPark', color: '#e99040' },
]

// Each shop is [name, unit reference, icon, bounds, door side].
// A floor-only reference means the listing did not supply a reliable unit code.
const tenants = [
  [
    ['Lotte Mart', 'LG-0010', 'basket', [-15, -11, 6, -7]],
    ['Guardian', 'LG-0030', 'heart', [6, -11, 14, -7]],
    ['Nail Track', 'LG', 'flower', [-21, -4.7, -17, 0], 'right'],
    ['Samsat', 'LG-0215', 'service', [-16, 2.6, -9, 6.4], 'top'],
    ['Pempek Ny Kamto', 'LG-0310', 'fish', [-8.8, 2.6, -3, 6.4], 'top'],
    ['Tong Tji Tea House', 'LG-0340', 'cup', [-2.8, 2.6, 3, 6.4], 'top'],
    ['Kedai Cobek', 'LG-0350', 'soup', [3.2, 2.6, 8.9, 6.4], 'top'],
    ['Ta Wan', 'LG-0450', 'soup', [9.1, 2.6, 15.9, 6.4], 'top'],
  ],
  [
    ['Metro', 'G-0010', 'bag', [-20, -12, -10.8, -7.1]],
    ['Digiplus', 'GF-0060', 'phone', [-10.6, -11.2, -5.4, -7.1]],
    ['Starbucks', 'G-0070', 'coffee', [-5.2, -11.2, -0.1, -7.1]],
    ['H&M', 'G-0080', 'shirt', [0.1, -11.2, 5.2, -7.1]],
    ['Crocs', 'GF-0150', 'shoe', [5.4, -11.2, 10.6, -7.1]],
    ['Gramedia', 'GF', 'book', [10.8, -12, 20, -7.1]],
    ['The Body Shop', 'G-0120', 'flower', [-21, -5.6, -17, 0.9], 'right'],
    ['Foot Locker', 'GF-0530', 'shoe', [-16, 2.55, -8, 5.9], 'top'],
    ['Samsung', 'G-0500', 'phone', [-4.7, 1.9, -0.1, 5.9], 'top'],
    ['iBox', 'G-0520', 'phone', [0.1, 1.9, 4.7, 5.9], 'top'],
    ['New Balance', 'GF-1070', 'shoe', [8, 2.55, 16, 5.9], 'top'],
    ['Marugame Udon', 'G-0450', 'soup', [-13, 9, -8, 12], 'top'],
    ['J.CO Donuts', 'G-0470', 'cake', [-4.6, 9, 1.5, 12], 'top'],
    ["My Kopi'O", 'G-0260', 'coffee', [1.7, 9, 7.8, 12], 'top'],
    ['Pizza Hut', 'GF', 'pizza', [8, 9, 13, 12], 'top'],
  ],
  [
    ['Metro', '1-0010', 'bag', [-20, -12, -10.8, -7.1]],
    ['Mothercare', '1-0020', 'toy', [-10.6, -11.2, -5.4, -7.1]],
    ['Watsons', 'FF 0035', 'heart', [-5.2, -11.2, -0.1, -7.1]],
    ['Watch Club', '1-0050', 'watch', [0.1, -11.2, 5.2, -7.1]],
    ['Beauty Haul', '1-0120', 'flower', [5.4, -11.2, 10.6, -7.1]],
    ['Minimal', '1-0130', 'shirt', [10.8, -12, 20, -7.1]],
    ['Garmin', '1-0220', 'watch', [-21, -5.6, -17, 0.9], 'right'],
    ['Skechers', '1-0480', 'shoe', [-16, 2.55, -8, 5.9], 'top'],
    ['Sport Station', '1-0510', 'shoe', [-4.7, 1.9, -0.1, 5.9], 'top'],
    ['Optik Tunggal', '1-0520', 'glasses', [0.1, 1.9, 4.7, 5.9], 'top'],
    ['C & F', '1-0550', 'flower', [8, 2.55, 16, 5.9], 'top'],
    ['Optik Seis', '1-0560', 'glasses', [-13, 9, -7.8, 12], 'top'],
    ['Optik Melawai', '1-0570', 'glasses', [7.8, 9, 13, 12], 'top'],
  ],
  [
    ['Cinema XXI', '2-0020', 'film', [-14.5, -12, -6.2, -7.2]],
    ['Mie Horizon', '2-0040', 'soup', [-6, -11, -2.2, -7.2]],
    ['Solo Steak', '2-0110', 'food', [-2, -11, 2, -7.2]],
    ['Ayam Keprabon', '2-0180', 'food', [2.2, -11, 6.4, -7.2]],
    ['Ayam Kress', '2-0190', 'food', [6.6, -11, 10.6, -7.2]],
    ['Funworld', '2-0310', 'game', [10.8, -12, 20, -7.2]],
    ['Montato', 'SF 0275', 'food', [-21, -11, -17, -7.1], 'right'],
    ['Daily Fresh', '2-0280', 'cup', [-21, -6.9, -17, -2.2], 'right'],
    ['Kidz Station', '2-0480', 'toy', [-16, 2.55, -9, 7.4], 'top'],
    ['ZAP Clinic', '2-0470', 'heart', [-8.8, 2.55, -3, 7.4], 'top'],
    ['Huawei', '2-0510', 'phone', [-2.8, 2.55, 3, 7.4], 'top'],
    ['Kiyowo', 'SF 05 40', 'bag', [3.2, 2.55, 9, 7.4], 'top'],
    ['Yoshi Sushi', 'FC-21', 'fish', [9.2, 2.55, 16, 7.4], 'top'],
  ],
]
const styles = {
  pizza: [2, 'Pizza', '#fa7d74'],
  coffee: [2, 'Coffee', '#5bc2a0'],
  cake: [2, 'Doughnuts', '#ff9fb4'],
  food: [2, 'Restaurant', '#ffa765'],
  cup: [2, 'Drinks', '#76cdaa'],
  fish: [2, 'Restaurant', '#fb8781'],
  soup: [2, 'Restaurant', '#f7b654'],
  film: [3, 'Cinema', '#bb94eb'],
  game: [3, 'Arcade', '#6f9cee'],
  toy: [1, 'Kids', '#fca6c0'],
  service: [4, 'Public services', '#72b2db'],
  heart: [4, 'Health & beauty', '#67c9c2'],
  basket: [1, 'Groceries', '#a0ce6c'],
  phone: [1, 'Electronics', '#70b9f2'],
  shoe: [1, 'Footwear', '#fa9776'],
  shirt: [1, 'Fashion', '#b69aee'],
  bag: [1, 'Fashion & accessories', '#f98fa7'],
  glasses: [1, 'Eyewear', '#85c9dc'],
  flower: [1, 'Beauty', '#fa9ac1'],
  watch: [1, 'Watches', '#999ae6'],
  book: [1, 'Books & stationery', '#ffcb72'],
}

export const soloLevels = tenants.map((shops, level) => {
  const list = shops.map(([name, unit, icon, bounds, side = 'bottom'], lot) => {
    const [x1, z1, x2, z2] = bounds,
      x = (x1 + x2) / 2,
      z = (z1 + z2) / 2
    const [category, detail, color] = styles[icon]
    const door = side === 'right' ? [x2, z] : [x, side === 'top' ? z1 : z2]
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    return {
      id: slug === 'metro' ? 'metro-' + soloFloors[level].code.toLowerCase() : slug,
      level,
      lot: lot % 9,
      name,
      category,
      icon,
      color,
      detail,
      unit,
      x,
      z,
      bounds,
      door,
    }
  })
  function facility(id, name, icon, detail, x, z, door = [x, z]) {
    list.push({ id, name, icon, level, category: icon === 'wc' ? 5 : 4, detail, x, z, door })
  }
  facility('lift-' + level, 'Lift', 'lift', 'West court', -12, -2.3, [-12, -0.8])
  facility('escalator-' + level, 'Escalators', 'escalator', 'East court', 12, -2.3, [12, -0.8])
  facility('wc-' + level, 'Restrooms', 'wc', 'East wing', 19, -2.3, [17, -2.3])
  if (level === 0) facility('parking', 'Car park', 'parking', 'Lower ground parking', -17, 8)
  if (level === 1) facility('entry', 'Main entrance', 'entry', 'South lobby', -6.3, 11.9)
  if (level === 2) facility('balcony', 'South gallery', 'pin', 'Balcony', 0, 11.5)
  if (level === 3) facility('foodpark', 'FoodPark', 'pin', 'Dining arcade', -16, -10.5)
  return list
})

// Diagram-inspired centre lines. Each tuple is a horizontal or vertical stretch.
// The two courts flank the arcade. Only GF and FF lead into the southern gallery.
export function aisles(level) {
  const lines = []
  for (const mid of [-12, 12]) {
    for (const z of [-5.7, 1.1]) lines.push([mid - 4, z, mid + 4, z])
    for (const x of [mid - 4, mid + 4]) lines.push([x, -5.7, x, 1.1])
  }
  for (const z of [-4.7, 0]) lines.push([-8, z, 8, z])
  if (level < 2) lines.push([-8, -2.3, 8, -2.3])
  if (level === 0) lines.push([-17, 1.1, -16, 1.1], [-17, 1.1, -17, 8])
  if (level === 1 || level === 2) {
    lines.push(
      [-11, 7.5, 11, 7.5],
      [-6.3, 0, -6.3, level === 1 ? 11.9 : 11.5],
      [6.3, 0, 6.3, level === 1 ? 7.5 : 11.5],
    )
    if (level === 2) lines.push([-6.3, 11.5, 6.3, 11.5])
  }
  if (level === 3) lines.push([-16, -10.5, -16, -5.7])
  return lines
}

export function addArcade(level, places, node, connect) {
  const id = ([x, z]) => 'aisle/' + [level, x, z].join('/')
  const segments = aisles(level).map(([a, b, c, d]) => ({
    horizontal: b === d,
    project: ([x, z]) => [Math.min(c, Math.max(a, x)), Math.min(d, Math.max(b, z))],
    stops: [
      [a, b],
      [c, d],
    ],
  }))
  for (const h of segments.filter((s) => s.horizontal)) {
    for (const v of segments.filter((s) => !s.horizontal)) {
      const point = [v.stops[0][0], h.stops[0][1]]
      if (id(h.project(point)) === id(point) && id(v.project(point)) === id(point)) {
        h.stops.push(point)
        v.stops.push(point)
      }
    }
  }
  const edges = []
  for (const place of places) {
    const point = place.door
    const nearest = segments
      .map((s) => {
        const target = s.project(point)
        return { s, target, dist: Math.hypot(target[0] - point[0], target[1] - point[1]) }
      })
      // Approach each storefront perpendicular to its facade, never cut a corner.
      .filter(({ target }) => {
        if (!place.bounds) return target[0] === point[0] || target[1] === point[1]
        const [, back, right] = place.bounds
        if (point[0] === right) return target[1] === point[1] && target[0] >= right
        return target[0] === point[0] && (point[1] === back ? target[1] <= back : target[1] >= point[1])
      })
      .sort((a, b) => a.dist - b.dist)[0]
    if (!nearest) throw new Error('Missing aisle for ' + place.id)
    nearest.s.stops.push(nearest.target)
    node(place.id, level, ...point)
    edges.push([place.id, id(nearest.target)])
  }
  const created = new Set()
  for (const s of segments) {
    const axis = s.horizontal ? 0 : 1
    const stops = s.stops.sort((a, b) => a[axis] - b[axis])
    stops.forEach((p, i) => {
      if (!created.has(id(p))) {
        node(id(p), level, ...p)
        created.add(id(p))
      }
      if (i && id(stops[i - 1]) !== id(p)) edges.push([id(stops[i - 1]), id(p)])
    })
  }
  for (const edge of edges) connect(...edge)
}
