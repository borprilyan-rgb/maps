import { Color } from 'three'
const white = '#fffbea',
  metal = '#475578'
const tint = (color, amount) => new Color(color).lerp(new Color(white), amount)

export function storefront(k, p) {
  const { box, slab, ball, cyl, sign } = k
  const { x, z, color: c, lot, category } = p
  const h = [3.48, 3.18, 3.85, 3.25, 3.55, 3.16, 3.46, 3.14, 3.52][lot]
  const light = tint(c, 0.42),
    dark = new Color(c).multiplyScalar(0.63)
  const trim = lot % 2 ? c : light
  slab(x, h / 2, z, 7.76, h, 5.96, c, 0.43, 0.09)
  slab(x, 0.24, z, 7.92, 0.44, 6.12, white, 0.46)
  slab(x, h - 0.2, z, 7.92, 0.41, 6.14, white, 0.5)
  slab(x, h + 0.07, z, 7.98, 0.34, 6.19, c, 0.53)
  slab(x, h + 0.26, z, 7.35, 0.14, 5.6, light, 0.43, 0.035)
  slab(x, h + 0.333, z, 6.96, 0.08, 5.22, trim, 0.39, 0.025)
  // Windows on the short sides, framed with pilasters.
  for (const side of [-1, 1]) {
    const a = x + 3.895 * side
    box(a, 1.47, z, 0.06, 1.94, 4.85, white)
    for (let j = -1; j <= 1; j++) {
      box(a + 0.04 * side, 1.45, z + j * 1.56, 0.09, 1.6, 1.37, '#6898ad')
      box(a + 0.1 * side, 1.6, z + j * 1.56, 0.05, 1.26, 1.18, '#a8dce2')
      box(a + 0.15 * side, 2, z + j * 1.56, 0.06, 0.12, 1.19, '#ffedbd')
    }
  }
  // Both edges are glazed. The marked entrance is on the central aisle.
  for (const face of [-1, 1]) {
    const f = z + 3 * face
    const shopSign = face === 1
    box(x, 1.4, f, 6.96, 2.42, 0.15, white)
    for (const s of [-1, 1]) {
      const a = x + s * 2.21
      box(a, 1.36, f + 0.12 * face, 2.4, 1.91, 0.17, metal)
      box(a, 1.39, f + 0.2 * face, 2.19, 1.71, 0.1, lot % 3 === 0 ? '#79aeba' : '#7898b3')
      box(a, 1.82, f + 0.26 * face, 2.08, 0.71, 0.04, lot % 3 === 0 ? '#badfee' : '#a0dbe3')
      box(a, 1.02, f + 0.28 * face, 2.18, 0.1, 0.16, '#f3c68b')
      for (let j = -1; j < 2; j++) {
        const tone = [c, '#fff6c0', '#ffab89'][(lot + j + 1) % 3]
        if (category === 2) {
          ball(a + j * 0.57, 1.24, f + 0.27 * face, 0.5, 0.42, 0.29, tone)
          ball(a + j * 0.57, 1.48, f + 0.28 * face, 0.15, 0.17, 0.16, '#fb706a')
        } else {
          box(a + j * 0.57, 1.36, f + 0.27 * face, 0.4, 0.47 + (j === 0 ? 0.25 : 0), 0.19, tone, 0.06)
        }
      }
      box(a, 2.18, f + 0.24 * face, 2.14, 0.12, 0.08, '#fff5be')
      box(x + s * 0.94, 1.32, f + 0.18 * face, 0.18, 2.55, 0.39, c)
      box(x + s * 3.48, 1.39, f + 0.16 * face, 0.32, 2.66, 0.36, trim, 0.09)
      box(x + s * 0.407, 1.23, f + 0.15 * face, 0.78, 2.25, 0.16, metal)
      box(x + s * 0.407, 1.32, f + 0.25 * face, 0.64, 1.89, 0.06, '#85bace')
      box(x + s * 0.2, 1.15, f + 0.31 * face, 0.067, 0.48, 0.12, '#ffe28a')
    }
    const canopy = category === 2 || lot === 0 || lot === 4
    if (canopy) {
      for (let i = -6; i <= 6; i++) {
        const q = i % 2 ? white : c
        box(x + i * 0.55, 2.51, f + face * 0.5, 0.555, 0.18, 1.06, q, 0, [face * 0.37, 0, 0])
        box(x + i * 0.55, 2.27, f + face * 0.98, 0.555, 0.24, 0.16, q, 0.075)
        ball(x + i * 0.55, 2.15, f + face * 0.99, 0.55, 0.25, 0.16, q)
      }
    } else box(x, 2.52, f + face * 0.45, 7.39, 0.19, 1.1, c, 0.08)
    box(x, h - 0.26, f + 0.19 * face, 5.37, 0.87, 0.22, dark, 0.1)
    if (shopSign) sign(x, h - 0.26, f + 0.312, 4.72, 0.85, p.name.toUpperCase(), '#fffdf7')
    else sign(x, h - 0.26, f - 0.312, 4.72, 0.85, p.name.toUpperCase(), '#fffdf7', null, [0, Math.PI, 0])
  }
  rooftop(k, p, h + 0.37)
}

// Oversized shop emblems read from above, even with the labels hidden.
function rooftop({ box, cyl, ball, ring }, p, y) {
  const { x, z, icon, color: c } = p
  const dark = new Color(c).multiplyScalar(0.46)
  if (icon === 'coffee' || icon === 'cup') {
    cyl(x, y + 0.57, z, 1.02, 1.16, white, 1.13)
    cyl(x, y + 1.15, z, 1.03, 0.06, '#944d36')
    ring(x, y + 1.15, z, 1.09, 0.09, white)
    ring(x + 1.14, y + 0.64, z, 0.44, 0.14, white, [0, 0, 0])
    ball(x - 0.17, y + 1.21, z, 0.76, 0.04, 0.44, '#ffdfa9', [0, -0.4, 0])
  } else if (icon === 'ice' || icon === 'cake') {
    if (icon === 'cake') {
      ring(x, y + 0.39, z, 1, 0.46, '#d68146')
      ring(x, y + 0.58, z, 1, 0.43, '#fa6b94')
      for (let j = 0; j < 14; j++)
        box(
          x + Math.cos(j * 0.45),
          y + 1,
          z + Math.sin(j * 0.45),
          0.27,
          0.08,
          0.1,
          j % 2 ? white : '#fee460',
          0,
          [0, j, 0],
        )
    } else {
      cyl(x, y + 0.5, z, 0.48, 1.06, '#d88437', 1.8)
      ball(x - 0.36, y + 1.2, z, 1.39, 1.33, 1.39, '#fff4c9')
      ball(x + 0.43, y + 1.43, z, 1.35, 1.37, 1.35, '#f6759a')
      ball(x + 0.3, y + 2.14, z, 0.39, 0.4, 0.39, '#e23b46')
    }
  } else if (icon === 'flower' || icon === 'art') {
    for (let i = 0; i < 8; i++)
      ball(
        x + Math.cos(i * 0.785) * 0.95,
        y + 0.34,
        z + Math.sin(i * 0.785) * 0.95,
        1.24,
        0.64,
        1.24,
        white,
      )
    ball(x, y + 0.6, z, 1.52, 0.78, 1.52, '#ffbb21')
  } else if (icon === 'shirt' || icon === 'bag' || icon === 'basket') {
    box(x, y + 0.72, z, 2.62, 1.49, 1.33, white, 0.16)
    for (const d of [-0.41, 0.41]) ring(x, y + 1.48, z + d, 0.66, 0.105, dark, [0, 0, 0])
    ball(x, y + 0.78, z + 0.65, 0.6, 0.56, 0.14, c)
  } else {
    // Recessed skylights
    box(x, y + 0.05, z, 4.08, 0.12, 2.45, dark, 0.055)
    for (let i = -1; i <= 1; i++) {
      box(x + 1.3 * i, y + 0.16, z, 1.19, 0.16, 2.23, '#a7e5f1', 0.07)
      box(x + 1.3 * i, y + 0.25, z - 0.54, 1.16, 0.02, 0.33, '#d3f5f2')
    }
  }
}
