import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import {
  ArrowDown,
  ArrowDownRight,
  Braces,
  BrainCircuit,
  CodeXml,
  Cpu,
  Database,
  Globe,
  Layers,
  Network,
  ScanFace,
  Server,
  Workflow,
  Terminal,
  MapPin,
  Map,
  Laptop,
  GitBranch,
  Blocks,
  DatabaseZap,
  type LucideIcon,
} from 'lucide-react'
import {
  siOpenjdk,
  siPython,
  siTypescript,
  siReact,
  siHtml5,
  siCss,
  siJavascript,
  siOpencv,
  siFastapi,
  siSqlalchemy,
  siGooglegemini,
  siPostgresql,
  siSupabase,
  siGit,
  siGithub,
  siLinux,
  siLeaflet,
  type SimpleIcon,
} from 'simple-icons'
import { DOMAINS } from './data'
import './skills.css'

const categories = [CodeXml, Layers, BrainCircuit, DatabaseZap, Terminal, Cpu]
const symbols: Record<string, SimpleIcon | LucideIcon> = {
  Java: siOpenjdk,
  Python: siPython,
  SQL: Database,
  TypeScript: siTypescript,
  React: siReact,
  HTML5: siHtml5,
  CSS3: siCss,
  JavaScript: siJavascript,
  OpenCV: siOpencv,
  FastAPI: siFastapi,
  WebSockets: Network,
  AsyncIO: Workflow,
  SQLAlchemy: siSqlalchemy,
  DeepFace: ScanFace,
  Playwright: Globe,
  'Google Gemini/OpenAI APIs': siGooglegemini,
  PostgreSQL: siPostgresql,
  PostGIS: MapPin,
  'Supabase (Auth, Row-Level Security)': siSupabase,
  Git: siGit,
  GitHub: siGithub,
  Linux: siLinux,
  Leaflet: siLeaflet,
  OSRM: Map,
  'Data Structures & Algorithms': GitBranch,
  OOP: Blocks,
  DBMS: Server,
  'Operating Systems': Laptop,
}
const compact = matchMedia('(max-height: 600px), (max-width: 359px)')
const count = DOMAINS.length
const pad = (n: number) => String(n).padStart(2, '0')

function SkillIcon({ skill }: { skill: string }) {
  const Icon = symbols[skill] ?? Braces
  return 'path' in Icon ? (
    <svg viewBox="0 0 24 24" fill={'#' + Icon.hex}>
      <path d={Icon.path} />
    </svg>
  ) : (
    <Icon strokeWidth={1.65} />
  )
}

// The dots rotate on a sphere. Project the current group's icons on its outer
// ring, keeping their faces upright and changing size as they move in depth.
function SkillGlobe({
  active,
  position,
  still,
}: {
  active: number
  position: RefObject<number>
  still: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const orbit = useRef<HTMLDivElement>(null)
  const Center = categories[active]
  useEffect(() => {
    const field = canvas.current!
    const ctx = field.getContext('2d')
    if (!ctx) return
    const ring = orbit.current!
    const dots = Array.from({ length: 1150 }, (_, i) => {
      const y = 1 - (i + 0.5) / 575
      return { y, r: Math.sqrt(1 - y * y), a: i * 2.399963 }
    })
    let frame = 0,
      previous = 0,
      elapsed = 0,
      progress = position.current
    function draw(now: number) {
      if (!ctx) return
      const dt = Math.min(0.05, (now - previous) / 1000)
      previous = now
      elapsed += dt
      progress += (position.current - progress) * (1 - Math.exp(-dt * 7))
      const angle = progress * 1.65 + elapsed * 0.16
      const size = Math.round(field.clientWidth * Math.min(devicePixelRatio, 2))
      if (size !== field.width) field.width = field.height = size
      ctx.clearRect(0, 0, size, size)
      ctx.fillStyle = '#141414'
      const radius = size * 0.405
      for (const { a, r, y } of dots) {
        const x = r * Math.cos(a + angle)
        const z = r * Math.sin(a + angle)
        const dot = size * (0.002 + 0.002 * (z + 1))
        ctx.globalAlpha = 0.31 + 0.23 * z
        ctx.fillRect(size * 0.5 + radius * x, size * 0.5 + radius * (y * 0.94 - z * 0.34), dot, dot)
      }
      const icons = ring.children
      for (let i = 0; i < icons.length; i++) {
        const phase = (2 * Math.PI * i) / icons.length + angle * 0.72 - 0.72
        const x = Math.cos(phase)
        const y = Math.sin(phase)
        const el = icons[i] as HTMLElement
        el.style.left = 50 + 43 * x + '%'
        el.style.top = 50 + 34 * y - 10 * x + '%'
        el.style.transform = 'translate(-50%,-50%) scale(' + (0.94 + 0.19 * y) + ')'
      }
      if (!still) frame = requestAnimationFrame(tick)
    }
    function tick(now: number) {
      if (now - previous < 1000 / 45) frame = requestAnimationFrame(tick)
      else draw(now)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) draw(performance.now())
    })
    observer.observe(field)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [position, still])
  return (
    <div className="skillSphere" aria-hidden="true">
      <canvas ref={canvas} width="500" height="500" />
      <div className="hub">
        <Center key={active} strokeWidth={1.5} />
      </div>
      <div ref={orbit} className="satellites">
        {DOMAINS[active].skills.map((skill, i) => (
          <span key={skill}>
            <i style={{ animationDelay: i * 34 + 'ms' }}>
              <SkillIcon skill={skill} />
            </i>
          </span>
        ))}
      </div>
    </div>
  )
}

export function Skills({ still }: { still: boolean }) {
  const track = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const position = useRef(0)
  const [active, setActive] = useState(0)
  const [stacked, setStacked] = useState(still || compact.matches)
  const restore = useRef<number | null>(null)
  useLayoutEffect(() => {
    if (restore.current === null) return
    const i = restore.current
    restore.current = null
    if (stacked) {
      stage
        .current!.querySelectorAll('.domain')
        [i].scrollIntoView({ behavior: 'instant', block: 'center' })
    } else {
      jump(i)
    }
  }, [stacked])
  useLayoutEffect(() => {
    const section = track.current!,
      panel = stage.current!
    let frame = 0
    let visibleIndex: number | null = null
    function layout() {
      // Carry the reading position across device rotation, including when
      // switching to the short-screen list. Leave other sections untouched.
      restore.current = visibleIndex
      setStacked(still || compact.matches)
      queue()
    }
    function sync() {
      frame = 0
      const rect = section.getBoundingClientRect()
      const distance = rect.height - panel.offsetHeight
      const offset = parseFloat(getComputedStyle(section).scrollMarginTop) || 0
      if (section.hasAttribute('data-list')) {
        const middle = (window.innerHeight + offset) / 2
        visibleIndex = null
        if (rect.top < middle && rect.bottom > middle) {
          const groups = Array.from(panel.querySelectorAll('.domain'))
          const index = groups.findIndex((group) => group.getBoundingClientRect().bottom > middle)
          visibleIndex = index < 0 ? count - 1 : index
          if (!still) setActive(visibleIndex)
        }
        return
      }
      const fraction = distance < 1 ? 0 : Math.min(1, Math.max(0, (offset - rect.top) / distance))
      position.current = fraction * (count - 1)
      const selected = Math.round(position.current)
      visibleIndex =
        rect.top <= offset + 1 && rect.bottom >= offset + panel.offsetHeight - 1 ? selected : null
      setActive(selected)
      panel.style.setProperty('--progress', String((position.current + 1) / count))
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    // The extra scroll space belongs to this section only. No wheel or
    // touch interception, so a fling can continue straight into Contact.
    const resize = new ResizeObserver(queue)
    resize.observe(section)
    resize.observe(panel)
    if (!still) compact.addEventListener('change', layout)
    window.addEventListener('scroll', queue, { passive: true })
    sync()
    return () => {
      compact.removeEventListener('change', layout)
      resize.disconnect()
      window.removeEventListener('scroll', queue)
      cancelAnimationFrame(frame)
    }
  }, [still])
  function jump(i: number) {
    const section = track.current!,
      panel = stage.current!
    const rect = section.getBoundingClientRect()
    const start = scrollY + rect.top - parseFloat(getComputedStyle(section).scrollMarginTop)
    const distance = rect.height - panel.offsetHeight
    window.scrollTo({ top: start + (distance * i) / (count - 1), behavior: 'instant' })
    setActive(i)
  }
  return (
    <section
      id="skills"
      className="chapter"
      aria-labelledby="skills-title"
      data-list={stacked ? '' : undefined}
      ref={track}
    >
      <div className="skillStage" data-list={stacked ? '' : undefined} ref={stage}>
        <div className="skillArt">
          <h2 id="skills-title">
            Skills<sup>({pad(count)})</sup>
          </h2>
          <SkillGlobe active={active} position={position} still={still} />
        </div>
        <div className="skillList">
          <div className="skillMeter" aria-hidden="true">
            <ArrowDown size={15} />
            Scroll to explore
            <div>
              <i />
            </div>
            <b key={active}>{pad(active + 1)}</b> / {pad(count)}
          </div>
          <div className="domains">
            {DOMAINS.map(({ title, skills }, i) => {
              const expanded = stacked || active === i
              const label = (
                <>
                  <span>{pad(i + 1)}</span>
                  {title}
                </>
              )
              return (
                <div className="domain" key={title}>
                  <h3>
                    {stacked ? (
                      label
                    ) : (
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={'domain-' + i}
                        onClick={() => jump(i)}
                        onKeyDown={(e) => {
                          const next =
                            e.key === 'ArrowDown'
                              ? i + 1
                              : e.key === 'ArrowUp'
                                ? i - 1
                                : e.key === 'Home'
                                  ? 0
                                  : e.key === 'End'
                                    ? count - 1
                                    : null
                          if (next === null) return
                          e.preventDefault()
                          const target = Math.max(0, Math.min(count - 1, next))
                          jump(target)
                          stage
                            .current!.querySelectorAll('button')
                            [target].focus({ preventScroll: true })
                        }}
                      >
                        {label}
                        <ArrowDownRight />
                      </button>
                    )}
                  </h3>
                  <div className="tools" id={'domain-' + i} aria-hidden={!expanded}>
                    <ul>
                      {skills.map((skill, j) => (
                        <li
                          key={skill}
                          style={{ transitionDelay: expanded ? j * 30 + 'ms' : '0ms' }}
                        >
                          <SkillIcon skill={skill} />
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
