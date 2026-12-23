import { soloFloors, soloLevels } from './solo.js'
import { english, indonesian } from './language.js'

// Existing shared links without a mall key belong to Little Plaza.
const params = new URLSearchParams(globalThis.location?.search)
export const isSolo = params.has('mall')
  ? params.get('mall') === 'solo'
  : !params.has('from') &&
    !params.has('to') &&
    globalThis.document?.documentElement.dataset.mall !== 'plaza' &&
    typeof window !== 'undefined'
export const mallKey = isSolo ? 'solo' : 'plaza'
export const mallName = isSolo ? 'The Park Mall Solo Baru' : 'Little Plaza'
export const homeFloor = isSolo ? 1 : 0
const plazaFloors = [
  { code: 'G', name: 'Garden Court', landmark: 'Fountain', color: '#2da586' },
  { code: 'L1', name: 'Style Avenue', landmark: 'Blossom tree', color: '#e0648a' },
  { code: 'L2', name: 'Play Park', landmark: 'Rocket', color: '#7753d7' },
  { code: 'L3', name: 'Sky Terrace', landmark: 'Sun garden', color: '#d67b27' },
]
export const categories = ['All places', 'Shops', 'Dining', 'Fun', 'Services', 'Restrooms']
export const lots = [
  [-16, -9],
  [-8, -9],
  [0, -9],
  [8, -9],
  [16, -9],
  [-16, 9],
  [-8, 9],
  [8, 9],
  [16, 9],
]
// id, display name, category, icon, facade, description
const tenants = [
  [
    ['bloom', 'Bloom', 1, 'flower', '#ff97b1', 'Fresh flowers & gifts'],
    ['bean', 'Bean & Co.', 2, 'coffee', '#55c8aa', 'Coffee & pastries'],
    ['luna', 'Luna', 1, 'shirt', '#b59afa', 'Clothing & accessories'],
    ['pages', 'Pages', 1, 'book', '#ffb45c', 'Books & stationery'],
    ['market', 'Fresh Mart', 1, 'basket', '#8fce67', 'Groceries & essentials'],
    ['momo', 'Momo', 2, 'cake', '#ff91aa', 'Cakes & patisserie'],
    ['sole', 'Sole Club', 1, 'shoe', '#71b9fb', 'Sneakers & sportswear'],
    ['scoop', 'Scoops', 2, 'ice', '#f5a86c', 'Ice cream & sorbet'],
    ['wc-g', 'Restrooms', 5, 'wc', '#76c8d7', 'Ground floor facilities'],
  ],
  [
    ['forma', 'Forma', 1, 'shirt', '#f6ac71', 'Contemporary clothing'],
    ['prism', 'Prism', 1, 'glasses', '#82bee8', 'Eyewear & sunglasses'],
    ['pearl', 'Pearl', 1, 'diamond', '#e5a3e4', 'Jewellery & watches'],
    ['linen', 'Linen', 1, 'shirt', '#76cdb6', 'Casualwear'],
    ['rosy', 'Rosy', 1, 'flower', '#ff97af', 'Beauty & skincare'],
    ['wc-1', 'Restrooms', 5, 'wc', '#76c8d7', 'Level 1 facilities'],
    ['pom', 'Pom Pom', 1, 'bag', '#b6a5ff', 'Bags & accessories'],
    ['stitch', 'Stitch', 4, 'scissors', '#f9cb68', 'Tailoring & repairs'],
    ['boba', 'Boba Bar', 2, 'cup', '#ec9194', 'Bubble tea & juices'],
  ],
  [
    ['pixel', 'Pixel', 3, 'game', '#a190fa', 'Arcade & games'],
    ['bits', 'Bits', 1, 'phone', '#72b9f8', 'Electronics & audio'],
    ['cosmo', 'Cosmo', 3, 'film', '#fd8d7a', 'Cinema & popcorn'],
    ['teddy', 'Teddy', 1, 'toy', '#fac36a', 'Toys & collectibles'],
    ['wc-2', 'Restrooms', 5, 'wc', '#76c8d7', 'Level 2 facilities'],
    ['canvas', 'Canvas', 3, 'art', '#ee9ecb', 'Arts & crafts studio'],
    ['snap', 'Snap!', 3, 'camera', '#7cd3bf', 'Photo booths'],
    ['pizza', 'Slice', 2, 'pizza', '#f59560', 'Pizza by the slice'],
    ['echo', 'Echo', 3, 'music', '#b19bea', 'Karaoke rooms'],
  ],
  [
    ['mori', 'Mori', 2, 'soup', '#89c88c', 'Ramen & rice bowls'],
    ['burger', 'Stack', 2, 'burger', '#fc936f', 'Burgers & fries'],
    ['sky', 'Sky Café', 2, 'coffee', '#6bc7dd', 'Brunch & coffee'],
    ['basil', 'Basil', 2, 'pizza', '#76cda4', 'Pasta & wood-fired pizza'],
    ['prayer', 'Prayer room', 4, 'moon', '#b598de', 'Quiet space for prayer'],
    ['juice', 'Zest', 2, 'cup', '#ffba5b', 'Juices & smoothies'],
    ['roll', 'Rolls', 2, 'cake', '#f28eb1', 'Cinnamon rolls & sweets'],
    ['koi', 'Koi', 2, 'fish', '#fe927a', 'Sushi & sashimi'],
    ['wc-3', 'Restrooms', 5, 'wc', '#76c8d7', 'Level 3 facilities'],
  ],
]
const plazaLevels = plazaFloors.map((floor, level) => {
  const shops = tenants[level].map(([id, name, category, icon, color, detail], lot) => {
    const [x, z] = lots[lot]
    return {
      id,
      name,
      category,
      icon,
      color,
      detail,
      level,
      lot,
      x,
      z,
      door: [x, Math.sign(z) * 5.9],
      unit: floor.code + '-' + String(lot + 1).padStart(2, '0'),
    }
  })
  function service(id, name, icon, detail, x, z, door = [x, z]) {
    return { id, name, category: 4, icon, detail, x, z, level, door }
  }
  return [
    ...shops,
    service('lift-' + level, 'Elevator', 'lift', 'All floors · Step-free', -19.5, 0, [-17.85, 0]),
    service('escalator-' + level, 'Escalators', 'escalator', 'Between adjacent floors', 18.7, 0, [16, 0]),
    service('court-' + level, floor.landmark, 'pin', floor.name, 0, 0, [0, 3.1]),
    level === 0
      ? service('entry', 'Main entrance', 'entry', 'South lobby', 0, 10.6)
      : service('lounge-' + level, 'Lounge', 'sofa', 'Seating area', 0, 10, [0, 8.25]),
  ]
})
export const floors = isSolo ? soloFloors : plazaFloors
export const levels = isSolo ? soloLevels : plazaLevels
export const places = levels.flat()
export const byId = new Map(places.map((p) => [p.id, p]))
export const floorName = (n, t = english) => floors[n].code + ' · ' + t(floors[n].name)
const unaccent = (text) =>
  text
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
// Index the two languages together, even if the visitor has switched the UI.
const aliases = {
  lift: 'lift elevator',
  wc: 'toilet bathroom wc kamar kecil',
  moon: 'musholla musala',
  escalator: 'tangga berjalan',
  parking: 'parking',
  basket: 'supermarket swalayan',
  film: 'film nonton',
  coffee: 'kafe cafe',
}
const searchIndex = new Map(
  places.map((p) => {
    const labels = [p.name, p.detail, categories[p.category], floors[p.level].name]
    const floorAliases = isSolo
      ? ['basement', '', 'level 1', 'level 2'][p.level]
      : p.level === 0
        ? 'ground'
        : 'level ' + p.level
    return [
      p,
      unaccent(
        [
          ...labels,
          ...(isSolo ? labels.map(indonesian) : []),
          p.unit,
          floors[p.level].code,
          floorAliases,
          aliases[p.icon],
        ].join(' '),
      ),
    ]
  }),
)
export const findPlaces = (query, category, floor) => {
  // Keep "lantai 1" together so the number cannot match a shop unit on another floor.
  const terms = unaccent(query).match(/\b(?:lantai|level) [12]\b|\S+/g) ?? []
  return places
    .filter((p) => {
      if (category && category !== p.category) return false
      const text = searchIndex.get(p)
      return terms.every((t) => text.includes(t))
    })
    .sort((a, b) => Number(b.level === floor) - Number(a.level === floor) || a.level - b.level)
}
