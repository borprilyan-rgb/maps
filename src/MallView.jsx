import { useEffect, useLayoutEffect, useRef, useState, useImperativeHandle } from 'react'
import { levels, isSolo, mallName } from './mall.js'
import { aisles, deckOutline } from './solo.js'
import { viewAt, limitPan, project, zoomAbout } from './scene/camera.js'
import { PlaceIcon } from './icons.jsx'
import { MapPin, Navigation2 } from 'lucide-react'

function ParkPlan({ floor }) {
  return (
    <>
      <polygon
        points={deckOutline(floor)
          .map((x) => x.join(','))
          .join(' ')}
        stroke="white"
        strokeWidth=".4"
        fill="#f7eddc"
      />
      {aisles(floor).map(([x1, y1, x2, y2], i) => (
        <line key={i} {...{ x1, y1, x2, y2 }} stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      ))}
      {[-12, 12].map((x) => (
        <circle key={x} cx={x} cy="-2.3" r="2.4" fill="#abddce" />
      ))}
      {floor > 1 && <rect x="-6.3" y="-3.6" width="12.6" height="2.6" rx="1" fill="#92cedf" />}
      {floor === 0 && <rect x="-15.5" y="7.4" width="31" height="4.7" rx=".5" fill="#b7c5d6" />}
      <rect x="17" y="-4.6" width="4" height="4.6" rx=".4" fill="#79c9da" />
      {levels[floor]
        .filter((p) => p.bounds)
        .map((p) => {
          const [x, y, right, bottom] = p.bounds
          return (
            <g key={p.id}>
              <rect x={x} y={y} width={right - x} height={bottom - y} rx=".36" fill={p.color} />
              <circle cx={p.door[0]} cy={p.door[1]} r=".36" fill="#fff" />
            </g>
          )
        })}
    </>
  )
}
function Plan({ floor, view: v }) {
  const [x, y] = project(v, 0, 0)
  return (
    <svg aria-hidden="true" className="plan">
      <g
        transform={
          'translate(' +
          x +
          ' ' +
          y +
          ') rotate(' +
          (v.angle * 180) / Math.PI +
          ') scale(' +
          v.base * v.zoom +
          ')'
        }
      >
        {isSolo ? (
          <ParkPlan floor={floor} />
        ) : (
          <>
            <rect
              x="-22"
              y="-13"
              width="44"
              height="26"
              rx="1.6"
              fill="#fffbf2"
              stroke="#fff"
              strokeWidth=".32"
            />
            {levels[floor].map((p) =>
              p.unit ? (
                <g key={p.id}>
                  <rect
                    x={p.x - 3.85}
                    y={p.z - 3}
                    width="7.7"
                    height="6"
                    rx=".45"
                    fill={p.color}
                    fillOpacity=".78"
                  />
                  <rect x={p.x - 0.7} y={p.door[1] - 0.2} width="1.4" height=".4" fill="#fff" />
                </g>
              ) : null,
            )}
            {[-10.4, 10.4].map((x) => (
              <rect key={x} x={x - 3} y="-1.45" width="6" height="2.9" rx="1" fill="#a3da9a" />
            ))}
            <circle r="2.8" fill={['#79dbed', '#ffbadf', '#b7a5ed', '#fde988'][floor]} />
            <rect x="-21.3" y="-2.5" width="3.6" height="5" rx=".35" fill="#beccdc" />
            <rect x="16.5" y="-2" width="4.7" height="4" rx=".35" fill="#beccdc" />
          </>
        )}
      </g>
    </svg>
  )
}

function RouteLine({ leg, v }) {
  const pts = leg.points.map((n) => project(v, n.x, n.z))
  const line = pts.map((a) => a.join(',')).join(' ')
  const [x, y] = pts[0],
    [tx, ty] = pts.at(-1)
  return (
    <svg className="trail" aria-hidden="true">
      <polyline points={line} stroke="white" strokeWidth="11" />
      <polyline points={line} stroke="#504bdf" strokeWidth="7" />
      <polyline className="dash" points={line} stroke="#b6eaff" strokeWidth="3" strokeDasharray="1 13" />
      <circle cx={x} cy={y} r="7" fill="#5755f3" stroke="white" strokeWidth="3" />
      <circle cx={tx} cy={ty} r="7" fill="#ff5a7f" stroke="white" strokeWidth="3" />
    </svg>
  )
}

function Markers({ t, view: v, floor, flat, start, selected, leg, onSelect, onOrigin }) {
  const compact = v.base * v.zoom < 14.3
  const tiny = v.base * v.zoom < 11
  const active = selected?.id
  const items = levels[floor].map((p) => {
    const name = t(p.name)
    const current = p.id === start.id
    const focused = p.id === active
    const identity = leg?.points.at(-1).id
    const stop = leg && (identity === p.id || (leg.change && p.icon === leg.change.kind))
    const priority = Boolean(focused || stop)
    const rooftop = isSolo
      ? p.unit
        ? p.z > 0
          ? 3.45
          : 4.95
        : p.icon === 'lift'
          ? 3.8
          : p.icon === 'entry'
            ? 0.35
            : 2.7
      : p.unit
        ? p.z < 0
          ? 6.39
          : 6.06
        : p.icon === 'lift'
          ? 5.1
          : p.icon === 'entry'
            ? 0.28
            : 2.85
    const position = project(v, p.x, p.z, flat ? 0 : rooftop)
    const expanded = priority || current
    // The compact origin reads "Start" in either view, so a long place name
    // must not push the marker away from the doorway.
    const space = current && (tiny || leg) ? 40 : expanded ? Math.max(65, name.length * 4 + 29) : 18
    const clamped = Math.max(space, Math.min(v.width - space, position[0]))
    const x = expanded && Math.abs(position[0] - clamped) < space ? clamped : position[0]
    const y = position[1]
    const major =
      p.bounds &&
      (p.bounds[2] - p.bounds[0] > 7 ||
        p.icon === 'coffee' ||
        p.icon === 'cake' ||
        (p.icon === 'phone' && p.z < 0) ||
        p.icon === 'film')
    const small = !priority && !current && (compact || !p.unit || (isSolo && !major && v.zoom < 1.31))
    const hidden = (!priority && !current && p.icon === 'pin' && !flat) || (leg && !priority && !current)
    return { p, name, current, focused, stop, priority, x, y, small, hidden }
  })
  // Keep the most important labels readable on tight screens and when rotating.
  const used = []
  return items
    .sort(
      (a, b) =>
        Number(b.priority) * 4 + Number(b.current) * 2 - Number(a.priority) * 4 - Number(a.current) * 2,
    )
    .map(({ p, name, x, y, current, focused, stop, priority, small, hidden }) => {
      const width = small ? (tiny ? 22 : 30) : current && (tiny || leg) ? 68 : name.length * 7.4 + 46
      const available = used.every(
        ([u, w, d]) =>
          Math.abs(u - x) > (d + width) / 2 + 3 ||
          Math.abs(w - (current && !flat && !leg ? y - 15 : y)) > (tiny ? 27 : 35),
      )
      const dot = !available && !priority && !current
      if (!hidden && !dot) used.push([x, current && !flat && !leg ? y - 15 : y, width])
      if (hidden || dot || (!available && current && !priority)) return null
      const caption =
        flat &&
        small &&
        p.unit &&
        (p.bounds
          ? (v.angle === 0 ? p.bounds[2] - p.bounds[0] : p.bounds[3] - p.bounds[1]) * v.zoom * v.base >
            name.length * 5.7 + 10
          : v.zoom * v.base > 10)
      const cls = [
        caption ? 'caption' : '',
        'marker',
        small ? 'mini' : '',
        tiny ? 'tiny' : '',
        focused || stop ? 'chosen' : '',
        current ? 'origin' : '',
        flat || leg ? 'flat' : '',
      ].join(' ')
      return (
        <button
          key={p.id}
          className={cls}
          style={{ left: x, top: y }}
          data-place={p.id}
          disabled={!!leg}
          title={name}
          aria-label={current ? t('Start at') + ' ' + name : name}
          onClick={() => (current && !leg ? onOrigin() : onSelect(p))}
        >
          {current ? (
            <>
              <Navigation2 size={15} fill="white" />
              <b>{tiny || leg ? t('Start') : name}</b>
            </>
          ) : (
            <>
              <PlaceIcon p={p} />
              {(!small || caption) && <b>{name}</b>}
            </>
          )}
        </button>
      )
    })
}

export default function MallView({
  ref,
  t,
  floor,
  flat,
  unsupported,
  start,
  selected,
  leg,
  onSelect,
  onOrigin,
  onBlank,
  onAngle,
}) {
  const canvas = useRef(),
    engine = useRef(),
    drag = useRef(new Map()),
    blockClick = useRef(false)
  const getBase = () => viewAt(innerWidth, innerHeight, flat, !!selected, !!leg)
  const [v, set] = useState(getBase)

  const [loaded, ready] = useState(false)
  function reset() {
    set(getBase())
  }
  useLayoutEffect(() => {
    reset()
    window.addEventListener('resize', reset)
    return () => window.removeEventListener('resize', reset)
  }, [floor, flat, selected?.id, !!leg])
  useImperativeHandle(ref, () => ({
    zoom: (n) => set((v) => limitPan(zoomAbout(v, n))),
    rotate: (n) => set((v) => ({ ...v, angle: v.angle + n })),
    reset,
  }))
  useEffect(() => {
    let live = true
    const c = canvas.current
    function lost(e) {
      e.preventDefault()
      unsupported()
    }
    c.addEventListener('webglcontextlost', lost)
    ;(async () => {
      try {
        const { createRenderer } = await import('./scene/renderer.js')
        await document.fonts.ready
        if (!live) return
        if (!c.getContext('webgl2', { antialias: true, alpha: true })) {
          unsupported()
          return
        }
        engine.current = createRenderer(c)
        ready(true)
      } catch (e) {
        console.warn('3D unavailable', e)
        if (live) unsupported()
      }
    })()
    return () => {
      live = false
      c.removeEventListener('webglcontextlost', lost)
      engine.current?.dispose()
    }
  }, [])
  useLayoutEffect(() => {
    onAngle(v.angle)
    if (loaded && !flat) {
      try {
        engine.current.render(v, floor)
      } catch (e) {
        console.error(e)
        unsupported()
      }
    }
  }, [loaded, v, floor, flat])
  const pan = (dx, dy) => set((v) => limitPan({ ...v, panX: v.panX + dx, panY: v.panY + dy }))
  function down(e) {
    blockClick.current = false
    const control = e.target.closest('button') || e.currentTarget
    control.setPointerCapture(e.pointerId)
    drag.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  function move(e) {
    const active = drag.current,
      last = active.get(e.pointerId)
    if (!last) return
    const dx = e.clientX - last.x,
      dy = e.clientY - last.y
    if (!blockClick.current && Math.hypot(dx, dy) < 4) return
    blockClick.current = true
    const point = { x: e.clientX, y: e.clientY }
    active.set(e.pointerId, point)
    if (active.size === 2) {
      const p = [...active.values()].find((a) => a !== point)
      const dist = (q) => Math.max(1, Math.hypot(q.x - p.x, q.y - p.y))
      const bearing = (q) => Math.atan2(q.y - p.y, q.x - p.x)
      set((v) =>
        limitPan({
          ...zoomAbout(v, dist(point) / dist(last), (p.x + point.x) / 2, (p.y + point.y) / 2),
          angle: flat ? v.angle : v.angle + bearing(point) - bearing(last),
        }),
      )
    } else if (!flat && (e.buttons === 2 || e.shiftKey)) set((v) => ({ ...v, angle: v.angle + dx * 0.008 }))
    else pan(dx, dy)
  }
  function click(e) {
    if (e.target.closest('button') || blockClick.current) {
      blockClick.current = false
      return
    }
    const x = e.clientX,
      y = e.clientY
    // Test the projected footprint and height of each shop.
    const sorted = [...levels[floor]].sort((a, b) => project(v, b.x, b.z)[1] - project(v, a.x, a.z)[1])
    for (const p of sorted) {
      const [u, w] = project(v, p.x, p.z)
      const k = v.base * v.zoom,
        a = v.angle
      for (let h = 0; h <= (flat ? 0 : p.unit ? 3.8 : 2.6); h += 0.42) {
        const i = (x - u) / k,
          j = ((y - w) / k + h * Math.cos(v.pitch)) / Math.sin(v.pitch)
        if (p.bounds) {
          const [left, back, right, front] = p.bounds
          const px = p.x + i * Math.cos(a) + j * Math.sin(a),
            pz = p.z + j * Math.cos(a) - i * Math.sin(a)
          if (px >= left && px <= right && pz >= back && pz <= front) {
            onSelect(p)
            return
          }
          continue
        }
        if (
          Math.abs(i * Math.cos(a) + j * Math.sin(a)) < (p.unit ? 3.91 : 2.25) &&
          Math.abs(j * Math.cos(a) - i * Math.sin(a)) < (p.unit ? 3.08 : 2.28)
        ) {
          onSelect(p)
          return
        }
      }
    }
    onBlank()
  }
  return (
    <div
      className="map"
      role="region"
      aria-label={t('Interactive mall map')}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(e) => drag.current.delete(e.pointerId)}
      onPointerCancel={(e) => drag.current.delete(e.pointerId)}
      onWheel={(e) =>
        set((v) => limitPan(zoomAbout(v, Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY)))
      }
      onContextMenu={(e) => e.preventDefault()}
      onClick={click}
      onClickCapture={(e) => {
        if (blockClick.current && e.detail) {
          e.stopPropagation()
          blockClick.current = false
        }
      }}
    >
      <canvas ref={canvas} hidden={flat} className="diorama" />
      {flat ? (
        <Plan view={v} floor={floor} />
      ) : (
        !loaded && (
          <div className="loading">
            <img src="/bag.svg" width="52" alt="" />
            {t('Opening')} {mallName}…
          </div>
        )
      )}
      {(flat || loaded) && (
        <div key={floor} className={'pins' + (leg ? ' following' : '')}>
          {leg && <RouteLine leg={leg} v={v} />}
          <Markers {...{ t, view: v, floor, flat, start, selected, leg, onSelect, onOrigin }} />
          {selected && selected.level === floor && !leg && selected.unit && (
            <span
              className="door"
              style={{ left: project(v, ...selected.door)[0], top: project(v, ...selected.door)[1] }}
            >
              <MapPin size={22} fill="#f95b83" />
            </span>
          )}
        </div>
      )}
    </div>
  )
}
