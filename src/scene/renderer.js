import * as T from 'three'
import { buildPark } from './park.js'
import { isSolo } from '../mall.js'
import { buildPlaza } from './plaza.js'
import { dispose } from './kit.js'
export function createRenderer(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 260)
  scene.add(new T.HemisphereLight(0xfffaff, 0xffeeeb, 1.83))
  const sun = new T.DirectionalLight(0xfff3dc, 1.82)
  sun.position.set(-18, 38, 19)
  sun.castShadow = true
  const shadowSize = innerWidth < 820 ? 1024 : 2048
  sun.shadow.mapSize.set(shadowSize, shadowSize)
  Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 25, bottom: -25, near: 0.1, far: 90 })
  sun.shadow.normalBias = 0.032
  sun.shadow.bias = -0.00018
  sun.shadow.radius = 3
  scene.add(sun)
  const fill = new T.DirectionalLight(0xd9f6ff, 0.57)
  fill.position.set(6, 10, -15)
  scene.add(fill)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  let group, level, width, height
  function render(v, l) {
    if (width !== v.width || height !== v.height) {
      width = v.width
      height = v.height
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8))
      renderer.setSize(width, height, false)
    }
    if (l !== level) {
      if (group) dispose(group)
      level = l
      group = isSolo ? buildPark(l) : buildPlaza(l)
      scene.add(group)
      renderer.shadowMap.needsUpdate = true
    }
    const { angle: a, pitch: p, base, zoom, cx, cy, panX, panY } = v
    const u = base * zoom
    camera.position.set(Math.sin(a) * Math.cos(p) * 90, Math.sin(p) * 90, Math.cos(a) * Math.cos(p) * 90)
    camera.lookAt(0, 0, 0)
    camera.left = (-cx - panX) / u
    camera.right = (width - cx - panX) / u
    camera.top = (cy + panY) / u
    camera.bottom = (cy + panY - height) / u
    camera.updateProjectionMatrix()
    renderer.render(scene, camera)
  }
  return {
    render,
    dispose() {
      if (group) dispose(group)
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
