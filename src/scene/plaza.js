import * as T from 'three'
import { modelKit, floorTexture } from './kit.js'
import { storefront } from './store.js'
import { levels } from '../mall.js'
const ivory = '#fffaf0',
  slate = '#475776',
  wood = '#d98c54'

export function tree(k, x, z, s = 1, pink = false) {
  const { cyl, ball } = k
  cyl(x, 0.36, z, 0.82 * s, 0.64, ivory, 1.13)
  cyl(x, 0.7, z, 0.8 * s, 0.08, '#90604d')
  cyl(x, 1.15 * s + 0.39, z, 0.16 * s, 1.95 * s, '#ab663b', 0.68)
  const colors = pink ? ['#ec6e9e', '#ff96b9', '#ffb3c7'] : ['#2eab70', '#64ca66', '#a4da4c']
  for (const [a, b, h, r, j] of [
    [0, 0.08, 2.44, 2.15, 0],
    [-0.51, 0.12, 2.7, 1.66, 1],
    [0.52, 0.05, 2.6, 1.59, 1],
    [0, -0.23, 3.31, 1.68, 2],
    [-0.12, 0.51, 2.9, 1.17, 2],
  ]) {
    ball(x + a * s, 0.18 + h * s, z + b * s, r * s, r * 1.07 * s, r * s, colors[j])
  }
  for (let i = 0; i < 6; i++)
    ball(
      x + Math.cos(i * 1.047) * s * 0.54,
      0.76,
      z + Math.sin(i * 1.047) * s * 0.54,
      0.64 * s,
      0.51 * s,
      0.64 * s,
      colors[i % 2],
    )
}

function garden(k, x, z, i) {
  const { slab, ball, box } = k
  slab(x, 0.34, z, 5.5, 0.64, 2.45, ivory, 0.87)
  slab(x, 0.68, z, 5.2, 0.15, 2.16, '#449d69', 0.81)
  for (let j = -4; j <= 4; j++)
    for (const side of [-1, 1]) {
      ball(
        x + 0.5 * j,
        0.87,
        z + side * 0.57,
        0.88,
        0.61 + 0.2 * Math.sin(j),
        0.87,
        j % 2 ? '#7fcf54' : '#4db968',
      )
      ball(x + 0.51 * j, 1.2, z + side * 0.6, 0.31, 0.29, 0.31, j % 3 ? '#ffaf5e' : '#ff6590')
    }
  tree(k, x - 1.36, z, 1.05, i === 1)
  tree(k, x + 1.34, z, 0.83, i === 1)
  for (const sign of [-1, 1]) {
    for (let j = -1; j <= 1; j++) box(x, 0.61, z + sign * 2 + j * 0.265, 3.04, 0.16, 0.23, wood, 0.045)
    for (const a of [-1, 1]) box(x + a * 1.16, 0.33, z + sign * 2, 0.15, 0.57, 0.78, slate)
    for (const h of [0.96, 1.23]) box(x, h, z + sign * 1.66, 3, 0.22, 0.16, wood, 0.05)
  }
}

function fountain(k) {
  const { cyl, ring, ball } = k
  cyl(0, 0.25, 0, 2.94, 0.49, '#e6ba95')
  cyl(0, 0.51, 0, 2.76, 0.43, ivory)
  cyl(0, 0.72, 0, 2.56, 0.11, '#37cedf')
  ring(0, 0.79, 0, 2.68, 0.145, ivory)
  ring(0, 0.79, 0, 1.15, 0.059, '#c3ffff')
  cyl(0, 1.01, 0, 0.45, 0.82, ivory, 0.7)
  cyl(0, 1.44, 0, 0.6, 0.45, '#ffd59c', 2.21)
  cyl(0, 1.69, 0, 1.35, 0.12, '#52ddea')
  ring(0, 1.71, 0, 1.36, 0.118, ivory)
  cyl(0, 2, 0, 0.22, 0.57, '#ffbb54')
  ball(0, 2.37, 0, 0.64, 0.64, 0.64, '#ffb928')
  for (let j = 0; j < 10; j++) {
    const a = j * 0.6283
    cyl(Math.cos(a) * 1.38, 1.23, Math.sin(a) * 1.38, 0.074, 0.94, '#b3ffff')
    for (let i = 0; i <= 9; i++) {
      const q = i / 10,
        r = 2.32 - q * 0.77
      ball(Math.cos(a) * r, 0.82 + 3.67 * q * (1 - q), Math.sin(a) * r, 0.115, 0.19, 0.115, '#91f6ff')
    }
  }
}
function centerpiece(k, l) {
  const { cyl, ring, ball, box } = k
  if (l === 0) return fountain(k)
  cyl(0, 0.3, 0, 2.8, 0.55, ivory)
  cyl(0, 0.61, 0, 2.61, 0.18, l === 2 ? '#9d83fe' : '#97cc5e')
  ring(0, 0.67, 0, 2.62, 0.1, '#f2b26a')
  if (l === 2) {
    ball(0, 2.56, 0, 2.05, 3.77, 2.05, ivory)
    cyl(0, 4.18, 0, 0.83, 1.54, '#f35a68', 0.04)
    for (const q of [-1, 1]) ball(q * 0.93, 1.64, 0, 0.92, 1.78, 0.75, '#f35a68', [0, 0, q * 0.43])
    ball(0, 2.85, 0.94, 0.96, 0.96, 0.31, slate)
    ball(0, 2.85, 1.04, 0.79, 0.79, 0.33, '#8cdeef')
  } else {
    if (l === 1) tree(k, 0, 0, 1.53, true)
    else {
      ball(0, 2.26, 0, 2.51, 2.51, 2.51, '#ffbe31')
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        box(1.68 * Math.sin(a), 2.26 + 1.68 * Math.cos(a), 0, 0.25, 0.63, 0.39, '#ffab28', 0.1, [0, 0, -a])
      }
      for (const q of [-1, 1]) ball(q * 0.44, 2.45, 1.15, 0.15, 0.29, 0.16, slate)
    }
    for (let i = 0; i < 28; i++) {
      const a = (i * Math.PI) / 14,
        x = Math.cos(a) * 2.18,
        z = Math.sin(a) * 2.18
      ball(x, 0.9, z, 0.75, 0.84, 0.75, i % 2 ? '#67c165' : '#87d244')
      ball(x, 1.24, z, 0.46, 0.42, 0.46, i % 3 ? '#ff8188' : '#ffe188')
    }
  }
}

function transport(k, l) {
  const { box, slab, sign } = k
  // Lift bank on the west side
  slab(-19.54, 1.81, 0, 3.38, 3.61, 5.24, '#8596c3', 0.47)
  slab(-19.54, 3.68, 0, 3.55, 0.29, 5.4, ivory, 0.48)
  for (const side of [-1, 1]) {
    box(-17.83, 1.39, side * 1.14, 0.16, 2.74, 2.09, slate)
    for (const s of [-1, 1]) box(-17.72, 1.3, side * 1.14 + s * 0.44, 0.11, 2.52, 0.84, '#d9e9fb')
    box(-17.7, 2.98, side * 1.14, 0.04, 0.15, 0.54, '#70ffee')
  }
  sign(-19.54, 3.84, 0, 2.96, 1.2, 'LIFT', slate, null, [-Math.PI / 2, 0, 0])
  // A pair of short escalators. Top floor stairs descend away from the landing.
  const dir = l === 3 ? -1 : 1
  slab(18.6, 0.16, 0, 5.22, 0.31, 4.38, ivory, 0.49)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 15; j++) {
      const dy = (dir === 1 ? j : 14 - j) * 0.133
      box(16.36 + j * 0.32, 0.34 + dy, side, 0.34, 0.22, 1.69, slate)
      box(16.25 + j * 0.32, 0.464 + dy, side, 0.06, 0.03, 1.63, '#ffd167')
    }
  }
  for (const z of [-2, 0, 2]) {
    box(18.7, 1.62, z, 5.21, 0.96, 0.21, '#81d7e3', 0.07, [0, 0, dir * 0.387])
    box(18.7, 2.11, z, 5.44, 0.19, 0.29, slate, 0.087, [0, 0, dir * 0.387])
  }
}

export function person(k, x, z, index) {
  const { cyl, ball } = k
  const shirt = ['#f89c37', '#e774a1', '#7662df', '#2dabc7', '#76af48'][index % 5]
  const skin = ['#fece9d', '#bd794c', '#e4a173'][index % 3]
  for (const s of [-1, 1]) {
    ball(x + s * 0.136, 0.16, z, 0.21, 0.32, 0.24, slate)
    ball(x + s * 0.136, 0.096, z + 0.06, 0.22, 0.18, 0.32, ivory)
    ball(x + s * 0.292, 0.56, z, 0.15, 0.31, 0.18, skin)
  }
  cyl(x, 0.56, z, 0.292, 0.57, shirt, 0.75)
  ball(x, 1.1, z, 0.714, 0.744, 0.71, skin)
  ball(x, 1.32, z - 0.079, 0.78, 0.53, 0.79, index % 2 ? '#663734' : '#393452')
  if (index % 2) ball(x + 0.1, 1.61, z - 0.13, 0.38, 0.33, 0.38, '#663734')
  for (const s of [-1, 1]) ball(x + s * 0.13, 1.1, z + 0.34, 0.065, 0.09, 0.052, '#292138')
}
export function buildPlaza(l) {
  const group = new T.Group(),
    k = modelKit(group)
  const { slab, box, cyl, ball } = k
  slab(0, -1.22, 0, 43.6, 0.52, 25.62, '#7183c1', 1.78, 0.14)
  slab(0, -0.82, 0, 44.25, 0.72, 26.25, '#b1c7e4', 1.84, 0.13)
  slab(0, -0.47, 0, 44.28, 0.116, 26.26, '#8db6df', 1.86, 0.048)
  slab(0, -0.22, 0, 44.41, 0.46, 26.49, ivory, 1.89, 0.12)
  const deck = new T.Mesh(
    new T.PlaneGeometry(43.4, 25.42),
    new T.MeshStandardMaterial({ map: floorTexture(l) }),
  )
  deck.rotation.x = -Math.PI / 2
  deck.position.y = 0.019
  deck.receiveShadow = true
  group.add(deck)
  levels[l].filter((p) => p.unit).forEach((p) => storefront(k, p))
  for (const s of [-1, 1]) {
    garden(k, s * 10.4, 0, l)
    for (const t of [-1, 1]) {
      tree(k, s * 20.84, t * 10.6, 0.77, l === 1)
      tree(k, s * 20.8, t * 7.5, 0.63, l === 1)
      if (t > 0) tree(k, s * 3.4, 10.48, 0.76, l === 1)
      // Small globe lights at the garden edges
      cyl(s * 13.7, 1.18, t * 1.46, 0.075, 2.31, slate)
      cyl(s * 13.7, 0.23, t * 1.46, 0.19, 0.42, slate)
      ball(s * 13.7, 2.44, t * 1.46, 0.57, 0.57, 0.57, '#fff7bd')
    }
    box(s * 12, 0.34, 12.45, 15, 0.65, 0.18, '#a7dcec')
    box(s * 12, 0.75, 12.45, 15, 0.12, 0.21, ivory)
    for (let j = 0; j < 7; j++) box(s * (4.6 + j * 2.46), 0.39, 12.45, 0.09, 0.72, 0.2, ivory)
  }
  if (l) {
    slab(0, 0.37, 10.64, 4.09, 0.64, 1.7, '#e29e5d', 0.36)
    slab(0, 0.79, 10.64, 4.05, 0.33, 1.69, '#fbc672', 0.36)
    box(0, 1.23, 11.3, 4.07, 1.19, 0.47, '#edab66', 0.21)
  } else {
    slab(0, 0.051, 10.51, 4.63, 0.05, 3.48, '#87cbe2', 0.4, 0.019)
    for (let j = 0; j < 3; j++) box(0, -0.24 - j * 0.4, 13 + j * 0.48, 5.6, 0.4, 0.59, ivory, 0.08)
  }
  centerpiece(k, l)
  transport(k, l)
  ;[
    [-13.17, 3.4],
    [6.45, -3.59],
    [7.31, -3.48],
    [-6.43, -3.71],
    [2.13, 6.59],
    [14.24, 3.36],
    [-2.15, 8.6],
  ].forEach(([x, z], i) => person(k, x, z, i))
  k.finish()
  return group
}
