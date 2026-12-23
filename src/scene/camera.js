// A single orthographic projection drives both the WebGL scene and the HTML map.
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
export function viewAt(width, height, flat, focused, routing = false) {
  const portrait = height > width * 1.19
  const small = width <= 700 && height >= width
  const low = height < 581 && !small
  // When following a route, look almost straight down the aisles so the
  // nearest shop roofs don't appear to cover the highlighted path.
  const angle = portrait ? (flat || routing ? Math.PI / 2 : 1.31) : flat || routing ? 0 : 0.354
  const pitch = flat ? Math.PI / 2 : routing ? 1.312 : portrait ? 0.91 : 0.635
  const caption = small && flat && height > 790 && !routing && !focused
  const top = caption ? 169 : small ? 127 : low ? 63 : 95
  const bottom = small
    ? routing
      ? 248
      : focused
        ? 216
        : 163
    : low
      ? routing || focused
        ? 139
        : 59
      : routing
        ? 202
        : focused
          ? 180
          : 125
  const availH = Math.max(124, height - top - bottom)
  const availW = width - (small ? 24 : width < 1000 ? 125 : 196)
  const spanW = Math.cos(angle) * 44.5 + Math.sin(angle) * 26.7
  const spanH =
    (Math.sin(angle) * 44.5 + Math.cos(angle) * 26.7) * Math.sin(pitch) + (flat ? 0 : 6.2 * Math.cos(pitch))
  const base = Math.min(availW / spanW, availH / spanH)
  return {
    width,
    height,
    angle,
    pitch,
    base,
    zoom: 1,
    cx: width / 2,
    cy: top + availH / 2 + (flat ? 0 : base * (routing ? 0.45 : 1.47)),
    panX: 0,
    panY: 0,
  }
}
export function project(v, x, z, y = 0) {
  const { angle: a, pitch: p, cx, cy, panX, panY, zoom, base } = v
  const scale = zoom * base
  return [
    cx + panX + scale * (x * Math.cos(a) - z * Math.sin(a)),
    cy + panY + scale * ((x * Math.sin(a) + z * Math.cos(a)) * Math.sin(p) - y * Math.cos(p)),
  ]
}
export function zoomAbout(v, multiplier, x = v.cx, y = v.cy) {
  const next = clamp(v.zoom * multiplier, 0.7, 3.8)
  const scale = next / v.zoom
  return {
    ...v,
    zoom: next,
    panX: (v.panX + v.cx - x) * scale + x - v.cx,
    panY: (v.panY + v.cy - y) * scale + y - v.cy,
  }
}
export function limitPan(v) {
  const mx = v.base * v.zoom * 21,
    my = v.base * v.zoom * 16
  return { ...v, panX: clamp(v.panX, -mx, mx), panY: clamp(v.panY, -my, my) }
}
