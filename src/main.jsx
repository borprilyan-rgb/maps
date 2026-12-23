import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Search,
  ChevronDown,
  Leaf,
  Info,
  CornerUpRight,
  X,
  Plus,
  Minus,
  Layers3,
  HelpCircle,
  LocateFixed,
  ChevronRight,
  ArrowUpDown,
  Accessibility,
  CircleDot,
  MapPin,
  Check,
  ListOrdered,
  Navigation,
  SquareArrowOutUpRight,
  Move,
  Route,
  ChevronLeft,
  ArrowRight,
  MousePointer2,
} from 'lucide-react'
import {
  floors,
  categories,
  byId,
  findPlaces,
  floorName,
  isSolo,
  mallKey,
  mallName,
  homeFloor,
} from './mall.js'
import { route, instructions } from './routing.js'
import { PlaceIcon, categoryIcons, colors } from './icons.jsx'
import MallView from './MallView.jsx'
import '@fontsource-variable/outfit'
import '@fontsource-variable/nunito'
import './styles.css'

const params = new URLSearchParams(location.search)
document.title = mallName + ' · ' + (isSolo ? 'Concept map' : 'Interactive mall map')
const first = byId.get(params.get('from')) || byId.get('entry')
const last = byId.get(params.get('to'))
const valid = last && first !== last

function Button({ label, children, className = '', ...props }) {
  return (
    <button title={label} aria-label={label} className={'icon ' + className} {...props}>
      {children}
    </button>
  )
}

function Categories({ active, choose }) {
  return (
    <nav aria-label="Explore places" className="categories panel">
      {categories.map((name, index) => {
        const Icon = categoryIcons[index]
        return (
          <button
            key={name}
            aria-pressed={active === index}
            style={{ '--tone': colors[index] }}
            onClick={() => choose(index)}
          >
            <Icon strokeWidth={2.35} />
            <span>{name}</span>
          </button>
        )
      })}
    </nav>
  )
}

function Venues({ close, about }) {
  const ref = useRef()
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label="Choose a mall"
      onCancel={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <article className="guide venues panel">
        <Button label="Close malls" onClick={close}>
          <X />
        </Button>
        <h2>Choose a mall</h2>
        <a href="?mall=solo" aria-current={isSolo ? 'page' : undefined}>
          <Leaf />
          <span>
            <strong>The Park Solo Baru</strong>Indonesia · Concept map
          </span>
          {isSolo && <Check />}
        </a>
        <a href="?mall=plaza" aria-current={!isSolo ? 'page' : undefined}>
          <img src="/bag.svg" width="26" alt="" />
          <span>
            <strong>Little Plaza</strong>Fictional mall
          </span>
          {!isSolo && <Check />}
        </a>
        <button className="about-link" onClick={about}>
          <Info size={18} />
          Map guide &amp; sources
        </button>
      </article>
    </dialog>
  )
}

function Guide({ close }) {
  const dialog = useRef()
  useEffect(() => {
    dialog.current.showModal()
  }, [])
  return (
    <dialog ref={dialog} onCancel={close} onClick={(e) => e.target === dialog.current && close()}>
      <article className="guide panel">
        <Button label="Close guide" onClick={close}>
          <X />
        </Button>
        {isSolo ? (
          <>
            <h2>The Park Solo Baru</h2>
            <p className="disclaimer">
              Independent concept map. Shop locations, entrances, lifts and paths are approximate. Follow
              mall signs when visiting.
            </p>
            <p>
              Browse selected tenants on four levels in Sukoharjo, Central Java. The route preview
              illustrates how the app works.
            </p>
          </>
        ) : (
          <>
            <img src="/bag.svg" width="58" alt="" />
            <h2>Welcome to Little Plaza</h2>
            <p>
              Explore a fictional four-floor mall. The map starts at the main entrance unless you choose a
              different place.
            </p>
          </>
        )}
        <div>
          <Move />
          <span>
            <strong>Explore in 3D</strong>Drag to pan and pinch or scroll to zoom. Rotate with two fingers
            or Shift + drag. Tap the compass to reset.
          </span>
        </div>
        <div>
          <MousePointer2 />
          <span>
            <strong>Find a place</strong>Tap a shop, search by name or browse the categories. Use the level
            buttons to change floors.
          </span>
        </div>
        <div>
          <Route />
          <span>
            <strong>Plan a walk</strong>Choose Directions and set a start. Follow the trail and confirm each
            floor change. Step-free routes use the elevator.
          </span>
        </div>
        <p className="note">The start is a map reference. This demo doesn't track your position.</p>
        {isSolo && (
          <p className="sources">
            Aisles adapted and simplified from figures 6–9 in{' '}
            <a href="https://proceedings.ums.ac.id/siar/article/view/5679" target="_blank" rel="noreferrer">
              Pranata &amp; Astuti (2025)
            </a>
            ,{' '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
            . Tenant references from the{' '}
            <a target="_blank" rel="noreferrer" href="https://mall.theparksolo.com/tenant-directory.html">
              mall directory
            </a>
            .
          </p>
        )}
        <button className="primary" onClick={close}>
          Explore the mall <ArrowRight />
        </button>
      </article>
    </dialog>
  )
}

function Directory({
  panel,
  category,
  floor,
  query,
  changeQuery,
  pick,
  start,
  dest,
  chooseField,
  swap,
  close,
}) {
  const input = useRef()
  useEffect(() => {
    input.current.focus()
  }, [panel, category])
  const planning = panel === 'from' || panel === 'to'
  const list = findPlaces(query, category, floor)
  const active = panel === 'from' ? start : dest
  return (
    <section className="directory panel" aria-label={planning ? 'Plan directions' : 'Directory'}>
      <div className="directory-head">
        <h2>{planning ? 'Directions' : categories[category]}</h2>
        <Button label="Close search" onClick={close}>
          <X />
        </Button>
      </div>
      {planning && (
        <div className="endpoints">
          <div>
            <button className={panel === 'from' ? 'editing' : ''} onClick={() => chooseField('from')}>
              <CircleDot /> {start.name}
              <small>{floors[start.level].code}</small>
            </button>
            <button className={panel === 'to' ? 'editing' : ''} onClick={() => chooseField('to')}>
              <MapPin /> {dest?.name || 'Choose destination'}
              <small>{dest && floors[dest.level].code}</small>
            </button>
          </div>
          <Button label="Swap start and destination" disabled={!dest} onClick={swap}>
            <ArrowUpDown />
          </Button>
        </div>
      )}
      <label className="input">
        <Search size={20} />
        <input
          ref={input}
          type="search"
          aria-label="Find a place"
          placeholder={
            panel === 'from'
              ? 'Choose a starting point'
              : panel === 'to'
                ? 'Where are you going?'
                : 'Search ' + categories[category].toLowerCase()
          }
          value={query}
          onChange={(e) => changeQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              const result = list.find((p) => panel !== 'to' || p !== start)
              if (result) pick(result)
            }
          }}
        />
      </label>
      <div className="results">
        {!list.length && <p className="no-results">No matching places. Try a different name.</p>}
        {list.map((p, i) => (
          <React.Fragment key={p.id}>
            {p.level !== list[i - 1]?.level && <h3>{floorName(p.level)}</h3>}
            <button
              className="result"
              onClick={() => pick(p)}
              disabled={planning && panel === 'to' && p === start}
            >
              <PlaceIcon p={p} size={20} />
              <span>
                <strong>{p.name}</strong>
                <small>{p.detail}</small>
              </span>
              {planning && active === p ? (
                <Check />
              ) : (
                <>
                  {p.unit && <small>{p.unit}</small>}
                  <ChevronRight size={17} />
                </>
              )}
            </button>
          </React.Fragment>
        ))}
      </div>
    </section>
  )
}

function Walk({ journey, step, setStep, exit, edit, stepFree, toggle }) {
  const { from, to, legs, walk } = journey
  const leg = legs[step]
  const connector = leg.change?.kind === 'lift' ? 'elevator' : 'escalators'
  const next = leg.change && floors[leg.change.level].code
  const [copied, copy] = useState(false)
  const steps = useRef()
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  async function share() {
    const url = new URL(location.href)
    url.search = new URLSearchParams({
      mall: mallKey,
      from: from.id,
      to: to.id,
      ...(stepFree ? { stepFree: '1' } : {}),
    }).toString()
    try {
      await navigator.clipboard.writeText(url.toString())
      copy(true)
      timer.current = setTimeout(() => copy(false), 2000)
    } catch {
      window.prompt('Copy route link', url.toString())
    }
  }
  return (
    <section className="walk panel" aria-label="Walking directions">
      <div className="walk-header">
        <button onClick={edit} title="Edit route" className="summary">
          <span>{from.name}</span>
          <ArrowRight size={17} />
          <span>{to.name}</span>
        </button>
        <small>{isSolo ? 'Preview' : Math.round(walk) + ' m walk'}</small>
        <Button label={copied ? 'Link copied' : 'Copy route link'} onClick={share}>
          {copied ? <Check /> : <SquareArrowOutUpRight />}
        </Button>
        <Button label="Close route" onClick={exit}>
          <X />
        </Button>
      </div>
      <div className="instruction" aria-live="polite">
        <b>{floors[leg.level].code}</b>
        <div>
          <strong>{leg.change ? 'Take the ' + connector + ' to ' + next : 'Arrive at ' + to.name}</strong>
          <small>
            {isSolo
              ? 'Concept route · Unverified'
              : floorName(leg.level) + ' · ' + Math.round(leg.walk) + ' m on this floor'}
          </small>
        </div>
        <button className="steps-link" onClick={() => steps.current.showModal()}>
          <ListOrdered size={17} /> Steps
        </button>
      </div>
      <dialog
        ref={steps}
        aria-label="Route steps"
        onClick={(e) => e.target === steps.current && steps.current.close()}
      >
        <article className="guide steps panel">
          <Button label="Close steps" onClick={() => steps.current.close()}>
            <X />
          </Button>
          <h2>{isSolo ? 'Route preview' : 'Walking directions'}</h2>
          {isSolo && (
            <p className="disclaimer">
              Illustrative route only. Shop positions and accessible paths have not been checked on site.
            </p>
          )}
          <p>
            {from.name} → {to.name}
            {!isSolo && ' · ' + Math.round(walk) + ' m walk'}
          </p>
          {legs.map((part, i) => (
            <section key={i}>
              <h3>{floorName(part.level)}</h3>
              {part.walk > 0 && (
                <ol>
                  {instructions(part).map(({ action, length, cue }, n) => (
                    <li key={n}>
                      {action}
                      {!isSolo && ' for ' + Math.round(length) + ' m'}
                      {cue}.
                    </li>
                  ))}
                </ol>
              )}
              <strong>
                {part.change
                  ? 'Take the ' +
                    (part.change.kind === 'lift' ? 'elevator' : 'escalators') +
                    ' to ' +
                    floors[part.change.level].code +
                    '.'
                  : 'Arrive at ' + to.name + '.'}
              </strong>
            </section>
          ))}
          <button className="primary" onClick={() => steps.current.close()}>
            Back to map
          </button>
        </article>
      </dialog>
      <div className="walk-controls">
        <button className="step-free" aria-pressed={stepFree} onClick={toggle}>
          <Accessibility size={18} /> Step-free {stepFree && <Check size={15} />}
        </button>
        {step > 0 && (
          <Button label="Previous floor" onClick={() => setStep(step - 1)}>
            <ChevronLeft />
          </Button>
        )}
        <button className="primary" onClick={() => (leg.change ? setStep(step + 1) : exit())}>
          {leg.change ? 'Continue on ' + next : 'Finish'} {leg.change ? <ArrowRight /> : <Check />}
        </button>
      </div>
    </section>
  )
}

function App() {
  const [floor, setFloor] = useState(first.level)
  const [start, setStart] = useState(first)
  const [dest, setDest] = useState(valid ? last : null)
  const [selected, select] = useState(null)
  const [stepFree, accessible] = useState(params.get('stepFree') === '1')
  const [step, changeStep] = useState(0)
  const [panel, open] = useState(null)
  const [category, filter] = useState(0)
  const [query, search] = useState('')
  const [flat, switchView] = useState(false)
  const [noGL, fallback] = useState(false)
  const [angle, turn] = useState(0)
  const [guide, help] = useState(false)
  const [venues, switchMall] = useState(false)
  const map = useRef()
  const journey = useMemo(
    () => (dest && dest !== start ? route(start.id, dest.id, stepFree) : null),
    [start, dest, stepFree],
  )
  const leg = journey?.legs[step]
  function show(kind, category = 0) {
    filter(category)
    search('')
    open(kind)
  }
  function clear() {
    open(null)
    select(null)
    setDest(null)
    changeStep(0)
  }
  function showFloor(l) {
    const i = journey?.legs.findIndex((g) => g.level === l)
    if (i >= 0) {
      changeStep(i)
      open(null)
    } else clear()
    setFloor(l)
    map.current?.reset()
  }
  function inspect(p) {
    if (journey) return
    clear()
    setFloor(p.level)
    select(p)
  }
  function go(p, origin = start) {
    if (p === origin || !p) return
    clear()
    setStart(origin)
    setFloor(origin.level)
    setDest(p)
  }
  function pick(p) {
    if (panel === 'from') {
      if (dest && dest !== p) go(dest, p)
      else {
        clear()
        setStart(p)
        setFloor(p.level)
        show('to')
      }
    } else if (panel === 'to') go(p)
    else {
      clear()
      setFloor(p.level)
      select(p)
    }
  }
  function next(i) {
    changeStep(i)
    setFloor(journey.legs[i].level)
  }
  function categoryMenu(index) {
    if (panel === 'search' && index === category) open(null)
    else show('search', index)
  }
  useEffect(() => {
    function key(e) {
      if (guide || document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') {
        if (panel) open(null)
        else clear()
      }
      if (e.target.tagName === 'INPUT') return
      if (e.key === '/') {
        e.preventDefault()
        show('search')
      }
      if (e.key === '+' || e.key === '=') map.current.zoom(1.25)
      if (e.key === '-') map.current.zoom(0.8)
      if (e.key === '0') map.current.reset()
      if (!flat && e.key === 'ArrowLeft') map.current.rotate(-0.26)
      if (!flat && e.key === 'ArrowRight') map.current.rotate(0.26)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [guide, panel, flat])
  const controlClass = 'controls' + (journey ? ' routing' : '') + (selected ? ' inspecting' : '')
  return (
    <main className={controlClass + (isSolo ? ' park' : '')}>
      <div className="sky" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <i className={'cloud cloud' + i} key={i} />
        ))}
        {[
          [8, 24],
          [27, 13],
          [72, 19],
          [94, 28],
          [15, 74],
          [84, 78],
          [33, 89],
          [77, 8],
          [5, 58],
          [63, 82],
        ].map(([x, y]) => (
          <i key={x} className="star" style={{ left: x + '%', top: y + '%' }} />
        ))}
      </div>
      <MallView
        ref={map}
        {...{ floor, selected, start, leg, flat }}
        unsupported={() => {
          fallback(true)
          switchView(true)
        }}
        onAngle={turn}
        onSelect={inspect}
        onOrigin={() => show('from')}
        onBlank={() => {
          if (panel) open(null)
          else if (selected) select(null)
        }}
      />
      <header>
        <div className="mall-name">
          <button
            className="brand"
            onClick={() => {
              clear()
              setFloor(homeFloor)
              map.current.reset()
            }}
            aria-label={mallName + ' home'}
          >
            {isSolo ? (
              <>
                <span className="park-mark">
                  <Leaf size={29} />
                </span>
                <span className="park-title">
                  The Park<small>Solo Baru · Preview</small>
                </span>
              </>
            ) : (
              <>
                <img src="/bag.svg" alt="" />
                <span>
                  Little <em>Plaza</em>
                </span>
              </>
            )}
          </button>
          <Button label="Switch mall" className="swap" onClick={() => switchMall(true)}>
            <ChevronDown />
          </Button>
        </div>
        <button
          className="search panel"
          aria-label="Search shops and places"
          onClick={() => show('search')}
        >
          <Search />
          Search shops and places<kbd>/</kbd>
        </button>
        <div className="head-actions">
          <button className="primary directions" onClick={() => show('to')}>
            <span className="bend">
              <CornerUpRight />
            </span>
            Directions
          </button>
          <Button label="Map guide" className="panel guide-btn" onClick={() => help(true)}>
            <HelpCircle />
          </Button>
        </div>
      </header>
      <aside className="levels panel" aria-label="Floors">
        <Layers3 className="layers" />
        {[3, 2, 1, 0].map((i) => (
          <button
            key={i}
            aria-pressed={floor === i}
            title={floorName(i)}
            aria-label={floorName(i)}
            className={journey?.legs.some((g) => g.level === i) ? 'via' : ''}
            onClick={() => showFloor(i)}
          >
            {floors[i].code}
          </button>
        ))}
      </aside>
      <aside className="tools" aria-label="Map controls">
        <Button className="panel compass" label="Reset map view" onClick={() => map.current.reset()}>
          <span style={{ transform: 'rotate(' + angle + 'rad)' }}>
            <strong>N</strong>
            <i />
          </span>
        </Button>
        <div className="panel zoom">
          <Button label="Zoom in" onClick={() => map.current.zoom(1.28)}>
            <Plus />
          </Button>
          <Button label="Zoom out" onClick={() => map.current.zoom(1 / 1.28)}>
            <Minus />
          </Button>
        </div>
        {!noGL && (
          <Button
            className="panel mode"
            label={flat ? 'Switch to 3D' : 'Switch to 2D'}
            onClick={() => switchView(!flat)}
          >
            {flat ? '3D' : '2D'}
          </Button>
        )}
        <Button
          className="panel locate"
          label="Show starting point"
          onClick={() => {
            clear()
            setFloor(start.level)
            map.current.reset()
          }}
        >
          <LocateFixed />
        </Button>
      </aside>
      <div className="floor-caption" aria-live="polite">
        <div>
          {isSolo ? floors[floor].code + ' · Solo Baru' : floor === 0 ? 'Ground floor' : 'Level ' + floor}
        </div>
        <h1>{floors[floor].name}</h1>
      </div>
      {!journey && !selected && (
        <Categories active={panel === 'search' ? category : -1} choose={categoryMenu} />
      )}
      {!journey && !selected && (
        <button className="tip" onClick={() => help(true)}>
          {isSolo ? (
            <>
              <Info size={16} /> <span>Concept map · About &amp; sources</span>
            </>
          ) : (
            <>
              <Move size={16} /> <span>Drag to pan · Scroll to zoom</span>
            </>
          )}
        </button>
      )}
      {selected && (
        <section className="details panel" aria-label="Place details">
          <div className="place-name">
            <PlaceIcon p={selected} size={26} />
            <div>
              <h2>{selected.name}</h2>
              <small>
                {selected.unit || floors[floor].code} · {selected.detail}
              </small>
            </div>
            <Button label="Close details" onClick={clear}>
              <X />
            </Button>
          </div>
          <div className="detail-actions">
            <button
              className="secondary"
              onClick={() => {
                setStart(selected)
                clear()
              }}
            >
              <CircleDot />
              Start here
            </button>
            <button className="primary" onClick={() => (selected === start ? show('to') : go(selected))}>
              <Navigation size={16} />{' '}
              {selected === start ? 'Choose destination' : isSolo ? 'Preview route' : 'Get directions'}
            </button>
          </div>
        </section>
      )}
      {journey && leg && (
        <Walk
          journey={journey}
          step={step}
          setStep={next}
          edit={() => show('to')}
          exit={clear}
          stepFree={stepFree}
          toggle={() => {
            changeStep(0)
            setFloor(start.level)
            accessible(!stepFree)
          }}
        />
      )}
      {panel && (
        <>
          <div className="scrim" onClick={() => open(null)} />
          <Directory
            {...{ panel, category, floor, query, start, dest, pick }}
            close={() => open(null)}
            changeQuery={search}
            chooseField={show}
            swap={() => go(start, dest)}
          />
        </>
      )}
      {guide && <Guide close={() => help(false)} />}
      {venues && (
        <Venues
          close={() => switchMall(false)}
          about={() => {
            switchMall(false)
            help(true)
          }}
        />
      )}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)
