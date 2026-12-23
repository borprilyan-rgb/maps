import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

// Collect repeated primitives into instanced draws. All builders use x, height, z.
export function modelKit(root) {
  const batches = new Map()
  const object = new T.Object3D()
  // Storefronts share the same basic model, scaled to each unit's footprint.
  const frame = new T.Matrix4()
  function at(x, z, width, height, depth, rotation, draw) {
    frame
      .makeRotationY(rotation)
      .scale(new T.Vector3(width, height, depth))
      .setPosition(x, 0, z)
    try {
      draw()
    } finally {
      frame.identity()
    }
  }
  const matte = new T.MeshStandardMaterial({ roughness: 0.82 })
  function add(key, create, x, y, z, w, h, d, color, rotation = [0, 0, 0]) {
    if (!batches.has(key)) batches.set(key, { geometry: create(), items: [] })
    object.position.set(x, y, z)
    object.rotation.set(...rotation)
    object.scale.set(w, h, d)
    object.updateMatrix()
    batches.get(key).items.push([object.matrix.clone().premultiply(frame), new T.Color(color)])
  }
  function box(x, y, z, w, h, d, c, r = 0, rot) {
    if (!r) add('cube', () => new T.BoxGeometry(), x, y, z, w, h, d, c, rot)
    else add([w, h, d, r].join(','), () => new RoundedBoxGeometry(w, h, d, 2, r), x, y, z, 1, 1, 1, c, rot)
  }
  function ball(x, y, z, w, h, d, c, rotation) {
    add('orb', () => new T.SphereGeometry(0.5, 14, 10), x, y, z, w, h, d, c, rotation)
  }
  function cyl(x, y, z, rad, h, c, ratio = 1, rot, segments = 24) {
    add(
      'c' + ratio + '/' + segments,
      () => new T.CylinderGeometry(ratio, 1, 1, segments),
      x,
      y,
      z,
      rad,
      h,
      rad,
      c,
      rot,
    )
  }
  function ring(x, y, z, r, t, c, rot = [Math.PI / 2, 0, 0]) {
    const k = +(t / r).toFixed(3)
    add('r' + k, () => new T.TorusGeometry(1, k, 8, 36), x, y, z, r, r, r, c, rot)
  }
  function slab(x, y, z, w, h, d, c, r = 0.5, bevel = 0.065) {
    const key = 'slab' + [w, h, d, r, bevel].join('/')
    add(
      key,
      () => {
        const s = new T.Shape(),
          a = w / 2 - bevel,
          b = d / 2 - bevel
        s.moveTo(-a + r, -b)
        s.lineTo(a - r, -b)
        s.quadraticCurveTo(a, -b, a, -b + r)
        s.lineTo(a, b - r)
        s.quadraticCurveTo(a, b, a - r, b)
        s.lineTo(-a + r, b)
        s.quadraticCurveTo(-a, b, -a, b - r)
        s.lineTo(-a, -b + r)
        s.quadraticCurveTo(-a, -b, -a + r, -b)
        const shape = new T.ExtrudeGeometry(s, {
          depth: h - 2 * bevel,
          bevelThickness: bevel,
          bevelSize: bevel,
          bevelSegments: 3,
          curveSegments: 5,
        })
        return shape.rotateX(-Math.PI / 2).center()
      },
      x,
      y,
      z,
      1,
      1,
      1,
      c,
    )
  }
  function sign(x, y, z, w, h, txt, ink, back, rot = [0, 0, 0]) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (back) {
      ctx.fillStyle = back
      ctx.fillRect(0, 0, 512, 128)
    }
    ctx.font = '900 98px "Outfit Variable", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = ink
    ctx.fillText(txt, 256, 68, 475)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const panel = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
    )
    panel.position.set(x, y, z)
    panel.rotation.set(...rot)
    panel.applyMatrix4(frame)
    root.add(panel)
  }
  function finish() {
    for (const [key, { geometry, items }] of batches) {
      const meshes = new T.InstancedMesh(geometry, matte, items.length)
      items.forEach(([matrix, color], i) => {
        meshes.setMatrixAt(i, matrix)
        meshes.setColorAt(i, color)
      })
      meshes.receiveShadow = true
      meshes.castShadow = key !== 'ground'
      root.add(meshes)
    }
    batches.clear()
  }
  return { box, ball, cyl, ring, slab, sign, finish, at }
}

export function dispose(root) {
  const resources = new Set()
  root.traverse((obj) => {
    if (obj.geometry) resources.add(obj.geometry)
    if (obj.material) {
      resources.add(obj.material)
      if (obj.material.map) resources.add(obj.material.map)
    }
    if (obj.isInstancedMesh) resources.add(obj)
  })
  resources.forEach((r) => r.dispose())
  root.removeFromParent()
}

export function floorTexture(level) {
  const canvas = document.createElement('canvas')
  canvas.width = 1760
  canvas.height = 1040
  const g = canvas.getContext('2d')
  g.fillStyle = ['#fff3df', '#fff0e8', '#f2f2ff', '#fff1da'][level]
  g.fillRect(0, 0, 1760, 1040)
  for (let i = 0; i < 22; i++)
    for (let j = 0; j < 13; j++) {
      const x = i * 80,
        y = j * 80
      if ((i + j) % 2 === 0) {
        g.fillStyle = '#ffffff50'
        g.fillRect(x, y, 80, 80)
      }
      g.strokeStyle = '#e4dacf'
      g.lineWidth = 1
      g.strokeRect(x, y, 80, 80)
      g.save()
      g.translate(x, y)
      g.rotate(Math.PI / 4)
      g.fillStyle = '#e1c4ac'
      g.fillRect(-4, -4, 8, 8)
      g.restore()
    }
  for (const [r, c] of [
    [158, '#e9cbb2'],
    [152, '#fffaf0'],
    [140, '#f6dbc1'],
    [136, '#fff4df'],
  ]) {
    g.beginPath()
    g.arc(880, 520, r, 0, 2 * Math.PI)
    g.fillStyle = c
    g.fill()
  }
  // Soft contact shadows under the shops, garden and furniture.
  function shadow(x, z, w, d, blur = 35) {
    g.save()
    g.shadowColor = '#61345180'
    g.shadowOffsetY = 2000
    g.shadowBlur = blur
    g.fillStyle = '#634968'
    g.beginPath()
    g.roundRect(880 + (x - w / 2) * 40, 520 + (z - d / 2) * 40 - 2000, w * 40, d * 40, 22)
    g.fill()
    g.restore()
  }
  for (const z of [-9, 9]) for (const x of [-16, -8, 0, 8, 16]) if (x || z < 0) shadow(x, z, 7.5, 5.8)
  for (const x of [-11, 11]) shadow(x, 0, 5, 3)
  shadow(0, 0, 4.6, 4.6, 50)
  shadow(18.65, 0, 5, 3.2)
  shadow(-19.5, 0, 3, 4.5)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
