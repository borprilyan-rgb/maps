import * as T from 'three'
import { modelKit } from './kit.js'
import { storefront } from './store.js'
import { tree, person } from './plaza.js'
import { aisles, soloLevels, deckOutline } from '../solo.js'
const cream = '#fffbeb',
  gold = '#d79951',
  green = '#397c71',
  dark = '#454e6b'

// The notches at the south side of each podium follow the gallery it supports.
function podium(group, level) {
  const points = deckOutline(level)
  const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)))
  for (const [height, depth, color, bevel] of [
    [-0.98, 0.47, '#768bc4', 0.16],
    [-0.65, 0.36, '#b7d7e3', 0.27],
    [-0.25, 0.22, cream, 0.24],
  ]) {
    const geometry = new T.ExtrudeGeometry(shape, {
      depth,
      bevelThickness: 0.09,
      bevelSize: bevel,
      bevelSegments: 3,
    })
    geometry.rotateX(-Math.PI / 2)
    const base = new T.Mesh(geometry, new T.MeshStandardMaterial({ color }))
    base.position.y = height
    base.receiveShadow = true
    group.add(base)
  }
  const canvas = document.createElement('canvas')
  canvas.width = 1760
  canvas.height = 1040
  const ctx = canvas.getContext('2d')
  ctx.translate(880, 520)
  ctx.scale(40, 40)
  ctx.fillStyle = '#f0e4cf'
  ctx.fillRect(-22, -13, 44, 26)
  for (const [a, b, c, d] of aisles(level)) {
    ctx.strokeStyle = '#fff6e6'
    ctx.lineCap = 'round'
    ctx.lineWidth = 2.25
    ctx.beginPath()
    ctx.moveTo(a, b)
    ctx.lineTo(c, d)
    ctx.stroke()
  }
  for (let x = -22; x < 22; x += 1.4)
    for (let z = -13; z < 13; z += 1.4) {
      ctx.lineWidth = 0.017
      ctx.strokeStyle = '#ded0b7'
      ctx.strokeRect(x, z, 1.4, 1.4)
      ctx.fillStyle = '#d6bb9e'
      ctx.fillRect(x - 0.05, z - 0.05, 0.1, 0.1)
    }
  for (const x of [-12, 12]) {
    for (const [r, color] of [
      [4.3, '#caab80'],
      [4.19, '#ffedca'],
      [3.8, '#d9b777'],
      [3.72, '#fffbec'],
      [2.74, '#9dd8c6'],
      [2.61, '#eff8d5'],
    ]) {
      ctx.beginPath()
      ctx.ellipse(x, -2.3, r, r * 0.82, 0, 0, 2 * Math.PI)
      ctx.fillStyle = color
      ctx.fill()
    }
  }
  for (const shop of soloLevels[level].filter((p) => p.bounds)) {
    const [x, z, X, Z] = shop.bounds
    ctx.save()
    ctx.shadowColor = '#66335080'
    ctx.shadowBlur = 26
    ctx.fillStyle = '#957661'
    ctx.fillRect(x + 0.08, z + 0.08, X - x - 0.16, Z - z - 0.16)
    ctx.restore()
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const top = new T.ShapeGeometry(shape)
  const uv = top.getAttribute('uv'),
    position = top.getAttribute('position')
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / 44 + 0.5, position.getY(i) / 26 + 0.5)
  const deck = new T.Mesh(top.rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: texture }))
  deck.position.y = 0.065
  deck.receiveShadow = true
  group.add(deck)
}

function courts(k, level) {
  const { slab, box, sign, cyl, ball } = k
  slab(-12, 1.39, -2.3, 3.65, 2.68, 2.98, '#639b9d', 0.52)
  slab(-12, 2.83, -2.3, 3.96, 0.3, 3.18, cream, 0.5)
  slab(-12, 3.02, -2.3, 3.6, 0.13, 2.8, '#388582', 0.52, 0.04)
  box(-12, 1.32, -0.8, 2.6, 2.4, 0.18, dark)
  for (const side of [-1, 1]) {
    box(-12 + 0.59 * side, 1.22, -0.68, 1.13, 2.19, 0.12, '#b8e2ed')
    box(-12 + 1.49 * side, 1.34, -0.72, 0.12, 1.82, 0.12, gold)
  }
  sign(-12, 3.1, -2.3, 3.3, 1.03, 'LIFT', cream, null, [-Math.PI / 2, 0, 0])
  const direction = level === 3 ? -1 : 1
  const x = 12
  for (let i = 0; i < 13; i++) {
    const dy = (direction === 1 ? i : 12 - i) * 0.118,
      z = -0.9 - i * 0.26
    box(x, 0.2 + dy / 2, z, 3.1, 0.3 + dy, 0.28, dark)
    box(x, 0.36 + dy, z + 0.11, 3.12, 0.025, 0.065, '#ffcd66')
  }
  for (const dx of [-1.62, 0, 1.62]) {
    box(x + dx, 1.23, -2.46, 0.17, 0.77, 3.67, '#67c4cd', 0.07, [direction * 0.421, 0, 0])
    box(x + dx, 1.65, -2.46, 0.22, 0.13, 3.8, dark, 0.054, [direction * 0.421, 0, 0])
  }
  slab(19, 1.16, -2.3, 3.8, 2.2, 4.6, '#6ec1da', 0.64)
  slab(19, 2.35, -2.3, 4, 0.28, 4.8, '#b8edf7', 0.57)
  sign(19, 2.5, -2.3, 3.1, 1.36, 'WC', dark, null, [-Math.PI / 2, 0, 0])
  for (const s of [-1, 1]) {
    for (const offset of [-1, 1]) {
      tree(k, 12 * s + offset * 2.66, -2.5, 0.54, level === 2)
      cyl(12 * s + offset * 2.44, 1.08, -0.98, 0.065, 2.05, green)
      ball(12 * s + offset * 2.44, 2.19, -0.98, 0.46, 0.49, 0.46, '#ffe7aa')
    }
  }
}

function promenade(k, level) {
  const { slab, box, sign, ball, cyl } = k
  if (level >= 2) {
    // The upper arcade wraps a long open atrium.
    slab(0, 0.2, -2.32, 13.8, 0.24, 2.54, cream, 1)
    slab(0, 0.35, -2.32, 13.54, 0.13, 2.32, '#537c9d', 0.96, 0.03)
    slab(0, 0.429, -2.32, 12.58, 0.06, 1.69, '#83c4cf', 0.77, 0.025)
    for (const side of [-1, 1]) {
      box(0, 0.76, -2.32 + side * 1.18, 12.9, 0.65, 0.1, '#9ce6ec')
      box(0, 1.13, -2.32 + side * 1.18, 13, 0.12, 0.15, gold)
      for (let x = -6; x <= 6; x += 2) box(x, 0.78, -2.32 + side * 1.18, 0.08, 0.73, 0.13, cream)
    }
  } else {
    for (const x of [-5.6, 5.6]) {
      for (const z of [-3.5, -1.15]) {
        slab(x, 0.28, z, 3.73, 0.44, 0.83, cream, 0.37)
        for (let i = -3; i <= 3; i++) {
          ball(x + i * 0.45, 0.6, z, 0.71, 0.65, 0.71, i % 2 ? '#47af6a' : '#99d44a')
          ball(x + i * 0.45, 0.91, z, 0.26, 0.22, 0.26, i % 2 ? '#ff876e' : '#ffbc59')
        }
      }
    }
    for (const side of [-1, 1]) {
      tree(k, side * 2.74, -3.59, 0.52)
      box(side * 2.37, 0.31, -1.1, 1.7, 0.44, 0.56, '#d5a061', 0.14)
    }
  }
  if (level === 0) {
    slab(0, 0.14, 9.8, 31, 0.14, 4.91, '#98aabc', 0.62, 0.03)
    for (let j = -7; j <= 7; j++) {
      box(j * 2, 0.23, 9.8, 0.05, 0.02, 4.48, cream)
      if (j % 3) {
        const x = j * 2 + 1
        box(x, 0.55, 9.75, 1.55, 0.64, 3.31, ['#e66859', '#598bd4', cream][(j + 7) % 3], 0.27)
        box(x, 0.95, 9.61, 1.38, 0.68, 1.97, '#537186', 0.3)
        box(x, 1.26, 9.63, 1.27, 0.22, 1.52, cream, 0.1)
      }
    }
    sign(-2, 0.25, 9.8, 3.35, 1.05, 'P', cream, null, [-Math.PI / 2, 0, 0])
    for (const x of [-19, -17, 16, 18]) tree(k, x, -8, 0.8)
  }
  if (level === 1) {
    slab(-6.3, 0.11, 10.69, 2.95, 0.08, 4.12, '#76c4b4', 0.28, 0.03)
    for (const x of [-7.62, -4.98]) {
      cyl(x, 1.14, 11.97, 0.11, 2.24, green)
      slab(x, 2.3, 11.97, 0.52, 0.2, 0.55, gold, 0.15)
    }
    box(-6.3, 2.67, 11.97, 3.94, 0.81, 0.34, green, 0.12)
    sign(-6.3, 2.66, 12.152, 3.61, 0.73, 'THE PARK', cream)
  }
  if (level === 2) {
    slab(0, 0.25, 9.51, 10.1, 0.37, 2.13, '#ffedcb', 0.91)
    slab(0, 0.48, 9.51, 9.81, 0.17, 1.8, '#61aa93', 0.79)
    for (const x of [-3, -1, 1, 3]) tree(k, x, 9.5, 0.69, true)
  }
  if (level === 3) {
    for (const x of [-12, -7, -2, 3, 8, 13]) {
      cyl(x, 0.57, 9.65, 0.12, 0.99, green)
      cyl(x, 1, 9.65, 0.85, 0.17, cream)
      cyl(x, 1.93, 9.65, 0.052, 2.12, green)
      cyl(x, 2.97, 9.65, 1.39, 0.58, x % 2 ? '#fd8961' : '#ffc756', 0.06, undefined, 10)
      for (const s of [-1, 1]) cyl(x + s * 1.12, 0.34, 9.72, 0.4, 0.58, '#60bdaa')
    }
  }
  for (const side of [-1, 1]) {
    tree(k, 18.86 * side, 3.56, 1.04, level === 2)
    tree(k, 17.72 * side, 5.83, 0.79, level === 2)
    if (level === 1 || level === 2) tree(k, 14.8 * side, 9.7, 0.78)
  }
  const people = [
    [-14.1, -4.8],
    [1.12, -0.63],
    [6.98, -5.37],
    [7.55, -5.4],
    [14.6, 0.36],
    [-5.12, -0.48],
  ]
  if (level === 1 || level === 2) people.push([2.41, 8.1], [-7, 5.44])
  people.forEach(([x, z], i) => person(k, x, z, i))
}

export function buildPark(level) {
  const group = new T.Group(),
    k = modelKit(group)
  podium(group, level)
  for (const p of soloLevels[level].filter((p) => p.bounds)) {
    const [left, back, right, front] = p.bounds
    const sideways = p.door[0] === right
    const w = sideways ? front - back : right - left,
      d = sideways ? right - left : front - back
    const height = w > 7 ? 0.9 : d < 3.6 ? 0.57 : 0.72
    k.at(p.x, p.z, w / 8, height, d / 6.28, sideways ? Math.PI / 2 : 0, () =>
      storefront(k, { ...p, x: 0, z: 0 }),
    )
  }
  courts(k, level)
  promenade(k, level)
  k.finish()
  return group
}
