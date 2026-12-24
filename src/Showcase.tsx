import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Asterisk,
  ArrowDown,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Link,
  Menu,
  RotateCcw,
  X,
  Pause,
  Play,
  List,
} from 'lucide-react'
import { projects } from './data'
import { Portrait, type Disperse } from './Portrait'
import { makeSpace } from './space'
import resume from './assets/RESUME_MAIN.pdf'

const count = projects.length
const flight = count + 1.85
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (v: number) => Math.max(0, Math.min(1, v))
const ease = (t: number) => t * t * (3 - 2 * t)
const linkFor = (index: number) => '#project-' + projects[index - 1].id
const linkedProject = () => projects.findIndex((_, i) => location.hash === linkFor(i + 1)) + 1
const schedule = [
  { at: 8900, scene: 1 },
  { at: 12900, scene: 1, detail: true },
  { at: 15700, scene: 1 },
  { at: 16600, scene: 2 },
  { at: 19500, scene: 2, detail: true },
  { at: 22200, scene: 2 },
  { at: 23100, scene: 3 },
  { at: 25100, scene: 3, detail: true },
  { at: 27400, scene: 3 },
  { at: 27900, scene: flight },
  { at: 31600, scene: 0 },
]

function ProjectPanel({
  index,
  opened,
  close,
}: {
  index: number
  opened: boolean
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [copied, setCopied] = useState('')
  const p = projects[index - 1]
  useLayoutEffect(() => {
    const panel = ref.current!
    if (opened) {
      panel.showModal()
      panel.scrollTop = 0
    }
    return () => panel.close()
  }, [opened])
  async function copy() {
    const url = new URL(linkFor(index), location.href).href
    try {
      await navigator.clipboard.writeText(url)
      setCopied('Copied')
    } catch {
      setCopied(url)
    }
  }
  return (
    <dialog
      className="panel"
      ref={ref}
      aria-labelledby="project-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="panelBody">
        <div className="panelBar">
          <button onClick={close}>
            <ChevronLeft /> Close
          </button>
          <button onClick={copy}>
            <Link /> {copied === 'Copied' ? copied : 'Copy link'}
          </button>
          {p.githubUrl && (
            <a href={p.githubUrl} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight />
            </a>
          )}
          {p.liveUrl && (
            <a className="white" href={p.liveUrl} target="_blank" rel="noreferrer">
              Live site <ArrowUpRight />
            </a>
          )}
        </div>
        {copied.length > 6 && (
          <input
            readOnly
            aria-label="Project link"
            value={copied}
            onFocus={(e) => e.target.select()}
          />
        )}
        <div className="panelText">
          <span>{p.category}</span>
          <h2 id="project-title">{p.name}</h2>
          <p>{p.description}</p>
        </div>
        <figure>
          <img src={p.image} alt={p.name + ' interface'} />
          <figcaption>{p.techStack.join(' · ')}</figcaption>
        </figure>
        <div className="panelEnd">
          <strong>Have a project in mind?</strong>
          <a className="white" href="#contact" onClick={close}>
            Let’s talk <ArrowUpRight />
          </a>
        </div>
      </div>
    </dialog>
  )
}

export function Showcase() {
  const [open, setOpen] = useState(false)
  const [intro, setIntro] = useState(0)
  const [scene, setScene] = useState(linkedProject)
  const [detail, setDetail] = useState(() => !!linkedProject())
  const [playing, setPlaying] = useState(() => !motion.matches && !location.hash && scrollY < 2)
  const [reduced, setReduced] = useState(motion.matches)
  const travel = useRef<Disperse | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const lastWheel = useRef(0)
  const cardBox = useRef<HTMLDivElement>(null)
  const paint = useRef<ReturnType<typeof makeSpace> | null>(null)
  const state = useRef({ position: 0, amount: 0, panX: 0, panY: 0 })
  const touch = useRef({ x: 0, y: 0 })
  const index = Math.min(count, scene)
  const active = scene > 0
  const go = (n: number) => {
    setPlaying(false)
    setOpen(false)
    setDetail(false)
    setScene(n)
    if (linkedProject()) history.replaceState(null, '', location.pathname + location.search)
  }
  function home() {
    go(0)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function replay() {
    home()
    setIntro((i) => i + 1)
    setPlaying(!motion.matches)
  }
  function showDetail(n: number) {
    go(n)
    setDetail(true)
  }

  // Run once on entry. Any intentional input hands the tour over to the visitor.
  useEffect(() => {
    if (!playing) return
    const stop = () => setPlaying(false)
    const onScroll = () => {
      if (scrollY > 8) stop()
    }
    const onVisibility = () => {
      if (document.hidden) stop()
    }
    const timers = schedule.map(({ at, scene, detail }) =>
      window.setTimeout(() => {
        setScene(scene)
        setDetail(!!detail)
        if (!scene) stop()
      }, at),
    )
    window.addEventListener('scroll', onScroll)
    window.addEventListener('pointerdown', stop)
    window.addEventListener('keydown', stop)
    window.addEventListener('wheel', stop, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('keydown', stop)
      window.removeEventListener('wheel', stop)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [playing, intro])

  useEffect(() => {
    const change = () => {
      setReduced(motion.matches)
      setPlaying(false)
    }
    const hash = () => {
      const n = linkedProject()
      setPlaying(false)
      setScene(n)
      setDetail(!!n)
      if (n) window.scrollTo({ top: 0, behavior: 'instant' })
    }
    motion.addEventListener('change', change)
    window.addEventListener('hashchange', hash)
    return () => {
      motion.removeEventListener('change', change)
      window.removeEventListener('hashchange', hash)
    }
  }, [])
  useEffect(() => {
    if (!active || detail) return
    const keys = (e: KeyboardEvent) => {
      if (e.altKey || e.metaKey || e.ctrlKey || scrollY > 8) return
      if (e.key === 'Escape') home()
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        go(e.key === 'ArrowRight' ? (index % count) + 1 : index === 1 ? count : index - 1)
      }
    }
    // Advance one project per wheel gesture. Scrolling past the last one
    // continues through the regular document without trapping the visitor.
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || scrollY > 2 || !event.deltaY) return
      const now = performance.now()
      if (now - lastWheel.current < 780) {
        event.preventDefault()
        return
      }
      if (event.deltaY > 0 && index === count) return
      event.preventDefault()
      if (Math.abs(event.deltaY) < 4) return
      lastWheel.current = now
      go(index + Math.sign(event.deltaY))
    }
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', keys)
    }
  }, [active, detail, index])
  useEffect(() => {
    if (!playing && scene === flight) setScene(count)
  }, [playing, scene])

  // Keep current camera coordinates when an in-progress transition is interrupted.
  useLayoutEffect(() => {
    const field = canvas.current!
    const cards = Array.from(cardBox.current!.children) as HTMLElement[]
    const camera = state.current
    const from = camera.position
    const startAmount = camera.amount
    const duration = reduced
      ? 0
      : scene === flight
        ? 3650
        : !scene
          ? 1380
          : from === 0
            ? playing
              ? 3270
              : 1580
            : playing
              ? 1840
              : 1070
    const start = performance.now()
    let frame = 0,
      last = 0
    let x = 0,
      y = 0
    const move = (e: PointerEvent) => {
      x = clamp(e.clientX / innerWidth) - 0.5
      y = clamp(e.clientY / innerHeight) - 0.5
    }
    function draw(now: number) {
      const t = duration ? clamp((now - start) / duration) : 1
      const amount = scene
        ? startAmount + (1 - startAmount) * ease(clamp(t * 3.3))
        : startAmount * (1 - ease(t))
      const pos = scene
        ? from + (scene - from) * (scene === flight ? t : ease(t))
        : from * (1 - ease(t))
      camera.position = pos
      camera.amount = amount
      camera.panX += (x - camera.panX) * 0.08
      camera.panY += (y - camera.panY) * 0.08
      travel.current?.(amount)
      if (amount || startAmount) {
        paint.current ??= makeSpace(field)
        paint.current(pos, amount, camera.panX, camera.panY, reduced ? 0 : now)
      }
      cards.forEach((card, i) => {
        const delta = pos - (i + 1)
        const past = Math.max(0, delta)
        const scale = delta < 0 ? Math.exp(2.35 * delta) : 1 + past * past * 6
        const side = i % 2 ? -1 : 1
        const dx = side * (past * past * 235 + Math.min(5, -delta * 7)) + camera.panX * 3
        const dy =
          (i === 1 ? 1 : -1) * past * past * 155 + Math.min(4, -delta * 6) + camera.panY * 3
        const opacity =
          (scene ? amount : amount ** 6) *
          clamp(pos * 5) *
          clamp((delta + 1.67) * 2) *
          clamp((0.82 - delta) * 4)
        card.style.opacity = String(opacity)
        card.style.transform =
          'translate(-50%,-50%) translate(' + dx + 'vw,' + dy + 'vh) scale(' + scale + ')'
        card.style.zIndex = String(count - i)
      })
      if (t < 1 || (!reduced && scene)) frame = requestAnimationFrame(tick)
    }
    function tick(now: number) {
      if (last && now - last < 30 && camera.position === scene) {
        frame = requestAnimationFrame(tick)
        return
      }
      last = now
      if (field.getBoundingClientRect().bottom < 0 && camera.position === scene) return
      draw(now)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        cancelAnimationFrame(frame)
        draw(performance.now())
      }
    })
    if (scene) observer.observe(field)
    draw(start)
    if (!reduced) window.addEventListener('pointermove', move)
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [scene, reduced, intro, playing])

  return (
    <div
      id="home"
      className={'stage' + (active ? ' exploring' : '') + (detail ? ' inspecting' : '')}
    >
      <header inert={active}>
        <a
          className="logo"
          href="#home"
          aria-label="Replay Ankit Chaurasiya introduction"
          title="Replay intro"
          onClick={(e) => {
            e.preventDefault()
            replay()
          }}
        >
          AC
          <span>
            <Asterisk strokeWidth={3} />
          </span>
        </a>
        <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
          <a href="#home">Home</a>
          <a
            href="#work"
            onClick={(e) => {
              if (!reduced) {
                e.preventDefault()
                go(1)
              }
            }}
          >
            Work
          </a>
          <a href="#about">About</a>
          <a href="#skills">Skills</a>
          <a href={resume} download="Ankit-Chaurasiya-Resume.pdf">
            Résumé ↓
          </a>
        </nav>
        <a className="pill" href="#contact" onClick={() => setOpen(false)}>
          Let’s talk <ArrowUpRight />
        </a>
        <button
          className="menu"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <section className="hero" inert={active}>
        <Portrait key={intro} travel={travel} />
        <div className="heroInfo">
          <div className="intro">
            Software developer and AI engineer based in Bhopal. I build voice assistants, browser
            agents and EV route planners.
          </div>
          <div className="actions">
            {!reduced && (
              <button
                className="tour"
                onClick={playing ? () => setPlaying(false) : replay}
                onPointerDown={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {playing ? (
                  <>
                    <Pause /> Stop tour
                  </>
                ) : (
                  <>
                    <Play /> Replay tour
                  </>
                )}
              </button>
            )}
            <a
              className="scroll"
              href="#work"
              onClick={(e) => {
                if (!reduced) {
                  e.preventDefault()
                  go(1)
                }
              }}
            >
              Explore the work{' '}
              <span>
                <ArrowDown />
              </span>
            </a>
          </div>
        </div>
        <h1 aria-label="Ankit Chaurasiya">
          <svg viewBox="0 0 1200 200" aria-hidden="true">
            <text x="25" y="151" textLength="1147" lengthAdjust="spacingAndGlyphs">
              Ankit Chaurasiya
            </text>
          </svg>
        </h1>
      </section>
      <div
        className="space"
        inert={!active}
        onTouchStart={(e) => {
          const t = e.touches[0]
          touch.current = { x: t.clientX, y: t.clientY }
        }}
        onTouchEnd={(e) => {
          const t = e.changedTouches[0],
            dx = touch.current.x - t.clientX
          if (Math.abs(dx) > Math.max(45, Math.abs(touch.current.y - t.clientY))) {
            go(dx > 0 ? (index % count) + 1 : index === 1 ? count : index - 1)
          }
        }}
      >
        <canvas ref={canvas} aria-hidden="true" />
        <div className="cards" ref={cardBox}>
          {projects.map((p, i) => (
            <button
              key={p.id}
              className="focusCard"
              inert={index !== i + 1}
              aria-label={'View ' + p.name}
              onClick={() => showDetail(i + 1)}
            >
              <img src={p.image} alt="" />
              <span>{p.name} ↗</span>
            </button>
          ))}
        </div>
      </div>
      <div className="galleryUI" inert={!active}>
        <div className="galleryTop">
          <a href="#work" onClick={() => go(0)}>
            <List /> All projects
          </a>
          {playing && (
            <button onClick={() => go(index)}>
              <Pause /> Stop tour
            </button>
          )}
        </div>
        <div className="galleryBar">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              home()
            }}
          >
            Ankit Chaurasiya
          </a>
          <div className="controls">
            <button
              aria-label="Previous project"
              onClick={() => go(index === 1 ? count : index - 1)}
            >
              <ArrowLeft />
            </button>
            <button className="projectName" onClick={() => showDetail(index)}>
              {projects[index - 1]?.name}
              <ArrowUpRight />
            </button>
            <button aria-label="Next project" onClick={() => go((index % count) + 1)}>
              <ArrowRight />
            </button>
          </div>
          <span>
            {index} of {count} works
          </span>
          <button className="white" onClick={home}>
            <RotateCcw /> Back to home
          </button>
        </div>
      </div>
      {index > 0 && (
        <ProjectPanel key={index} opened={detail} index={index} close={() => go(index)} />
      )}
    </div>
  )
}
