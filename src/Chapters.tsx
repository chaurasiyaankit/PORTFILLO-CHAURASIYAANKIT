import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Asterisk,
  Check,
  Copy,
  MapPin,
  Minus,
  Plus,
} from 'lucide-react'
import { DOMAINS, strokes } from './data'
import { logos } from './space'
import resume from './assets/RESUME_MAIN.pdf'
import './chapters.css'

const email = 'ankitchaurasiya0841@gmail.com'
const socials = [
  ['GitHub', 'https://github.com/chaurasiyaankit'],
  ['LinkedIn', 'https://www.linkedin.com/in/chaurasiyaankit/'],
  ['Instagram', 'https://www.instagram.com/a.nnn.kk'],
]
const sections = ['About', 'Skills', 'Contact']
const still = new URLSearchParams(location.search).get('motion') === 'off'

function About() {
  return (
    <section id="about" className="chapter" aria-labelledby="about-title">
      <div className="bio">
        <div className="location">
          <MapPin size={15} /> Bhopal, India
        </div>
        <h2 id="about-title">About me</h2>
        <p className="lead">
          I’m Ankit, a software developer building voice assistants, browser agents and tools for EV
          drivers.
        </p>
        <p>
          I study computer science with a focus on data science at the Oriental Institute of Science
          &amp; Technology. I’m looking for an internship in software engineering, AI or data.
        </p>
        <p>
          I won first place in AgriTech at the BGI Hackathon with <strong>MKISANS</strong>, a
          marketplace where farmers sell crops directly to customers.
        </p>
        <a href={resume} download="Ankit-Chaurasiya-Resume.pdf" className="pill">
          Download résumé <ArrowDown />
        </a>
      </div>
      <div className="bioArt">
        <svg
          viewBox="350 340 965 365"
          className="autograph"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {strokes.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength="1"
              style={{ animationDelay: (i === 0 ? 0.15 : 1.35 + i * 0.19) + 's' }}
            />
          ))}
        </svg>
        <img src="/portrait.png" alt="Ankit Chaurasiya" width="1122" height="1402" />
        <div className="pixelCurtain" aria-hidden="true">
          {Array.from({ length: 16 * 20 }, (_, i) => (
            <i
              key={i}
              style={{ animationDelay: Math.floor(i / 16) * 0.033 + ((i * 79) % 37) * 0.012 + 's' }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

// Project an evenly spaced set of logos onto a sphere. Only animate the visible
// section, keeping the same orientation when the visitor scrolls away and back.
function SkillGlobe({ selection }: { selection: number }) {
  const root = useRef<HTMLDivElement>(null)
  const rotation = useRef(0)
  useEffect(() => {
    rotation.current += 0.65
  }, [selection])
  useEffect(() => {
    const globe = root.current!
    const points = Array.from(globe.children) as HTMLElement[]
    const positions = points.map((_, i) => {
      const y = 1 - (2 * (i + 0.5)) / points.length
      return { y, r: Math.sqrt(1 - y * y), angle: i * 2.399963 }
    })
    let frame = 0,
      last = 0,
      angle = 0
    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000)
      last = now
      rotation.current += dt * 0.18
      angle += (rotation.current - angle) * Math.min(1, dt * 4)
      positions.forEach(({ y, r, angle: a }, i) => {
        const x = r * Math.sin(a + angle),
          z = r * Math.cos(a + angle)
        const depth = z * 0.94 + y * 0.34
        const el = points[i]
        el.style.left = 50 + 42 * x + '%'
        el.style.top = 50 + 42 * (y * 0.94 - z * 0.34) + '%'
        el.style.transform = 'translate(-50%,-50%) scale(' + (0.78 + 0.38 * depth) + ')'
        el.style.opacity = String(0.66 + 0.34 * depth)
        el.style.zIndex = String(Math.round((1 + depth) * 100))
      })
      if (!still) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) draw(performance.now())
    })
    observer.observe(globe)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [])
  return (
    <div className="globeFrame" aria-hidden="true">
      <div ref={root} className="skillGlobe">
        {logos.map((icon) => (
          <span key={icon.title} title={icon.title}>
            <svg viewBox="0 0 24 24" fill={'#' + icon.hex}>
              <path d={icon.path} />
            </svg>
          </span>
        ))}
      </div>
    </div>
  )
}

function Skills() {
  const [active, setActive] = useState(0)
  return (
    <section id="skills" className="chapter" aria-labelledby="skills-title">
      <div className="skillArt">
        <h2 id="skills-title">
          Skills<sup>({String(DOMAINS.length).padStart(2, '0')})</sup>
        </h2>
        <SkillGlobe selection={active} />
      </div>
      <div className="domains">
        {DOMAINS.map(({ title, skills }, i) => {
          const expanded = active === i
          return (
            <div className="domain" key={title}>
              <h3>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={'domain-' + i}
                  onClick={() => setActive(expanded ? -1 : i)}
                >
                  <span>0{i + 1}</span>
                  {title}
                  {expanded ? <Minus /> : <Plus />}
                </button>
              </h3>
              <div className="tools" id={'domain-' + i} aria-hidden={!expanded}>
                <ul>
                  {skills.map((skill, j) => (
                    <li key={skill} style={{ transitionDelay: expanded ? j * 35 + 'ms' : '0ms' }}>
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function ContactForm() {
  const [status, setStatus] = useState('')
  const sending = status === 'Sending…'
  return (
    <form
      aria-label="Contact Ankit"
      onSubmit={async (e) => {
        e.preventDefault()
        if (sending) return
        const form = e.currentTarget
        setStatus('Sending…')
        try {
          const response = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              access_key: 'dbfcae16-bc7c-4297-a4a1-0fc7e46b3594',
              ...Object.fromEntries(new FormData(form)),
            }),
          })
          if (!response.ok || !(await response.json()).success) throw Error()
          form.reset()
          setStatus('Thanks, your message was sent.')
        } catch {
          setStatus('Couldn’t send. Please use the email link instead.')
        }
      }}
    >
      {['Name', 'Email', 'Subject', 'Message'].map((label, i) => (
        <label key={label}>
          <span>0{i + 1}</span>
          {label === 'Message' ? (
            <textarea name="message" aria-label="Message" placeholder="Message" required rows={3} />
          ) : (
            <input
              name={label.toLowerCase()}
              type={i === 1 ? 'email' : 'text'}
              aria-label={label}
              placeholder={label}
              required
              autoComplete={i === 0 ? 'name' : i === 1 ? 'email' : 'off'}
            />
          )}
        </label>
      ))}
      <div className="formEnd">
        <button className="pill" type="submit" disabled={sending}>
          {sending ? 'Sending…' : 'Send message'} <ArrowUpRight />
        </button>
        <p role="status">{sending ? '' : status}</p>
      </div>
    </form>
  )
}

function Contact() {
  const [copied, setCopied] = useState(false)
  const address = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  return (
    <footer id="contact" className="chapter" aria-labelledby="contact-title">
      <div className="invitation">
        <h2 id="contact-title">Let’s talk</h2>
        <p>Have a project in mind or an internship opportunity? I’d love to hear from you.</p>
        <div className="emailLine">
          <a ref={address} href={'mailto:' + email}>
            {email}
          </a>
          <button
            type="button"
            aria-label={copied ? 'Email copied' : 'Copy email'}
            title={copied ? 'Copied' : 'Copy email'}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email)
                setCopied(true)
              } catch {
                if (address.current) window.getSelection()?.selectAllChildren(address.current)
              }
            }}
          >
            {copied ? <Check /> : <Copy />}
          </button>
        </div>
        <div className="networks">
          {socials.map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noreferrer">
              {label}
              <ArrowUpRight />
            </a>
          ))}
        </div>
        <svg className="plane" viewBox="0 0 510 170" aria-hidden="true" fill="none">
          <path
            className="trail"
            d="M2 105C94 167 210 152 224 95C242 16 146 45 179 104C218 175 359 107 436 43"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="5 7"
          />
          <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
            <path d="M434 28L499 5L475 67L460 43L434 28ZM460 43L499 5M460 43L458 62L468 55" />
          </g>
        </svg>
      </div>
      <ContactForm />
      <div className="footline">
        <span>© {new Date().getFullYear()} Ankit Chaurasiya</span>
        <a href="#home">
          Back to top <ArrowUp />
        </a>
      </div>
    </footer>
  )
}

export function Chapters() {
  const root = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState('about')
  useEffect(() => {
    // The browser may try to resolve the initial fragment before React mounts.
    const hash = location.hash
    const target = document.getElementById(hash.slice(1))
    if (target && (root.current!.contains(target) || hash === '#work')) {
      target.scrollIntoView({ behavior: 'instant' })
      const start = scrollY
      document.fonts.ready.then(() => {
        if (location.hash === hash && Math.abs(scrollY - start) < 2)
          target.scrollIntoView({ behavior: 'instant' })
      })
    }
    const chapters = Array.from(root.current!.querySelectorAll('.chapter'))
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) entry.target.classList.toggle('entered', entry.isIntersecting)
    })
    const track = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id)
      },
      { rootMargin: '-25% 0px -65%' },
    )
    for (const section of chapters) {
      reveal.observe(section)
      track.observe(section)
    }
    return () => {
      reveal.disconnect()
      track.disconnect()
    }
  }, [])
  return (
    <div ref={root} className={'chapters' + (still ? ' noMotion' : '')}>
      <div className="chapterNav" role="navigation" aria-label="Portfolio sections">
        <a href="#home" aria-label="Home" className="logo">
          AC
          <span>
            <Asterisk strokeWidth={3} />
          </span>
        </a>
        <div>
          <a href="#work">Work</a>
          {sections.map((name) => (
            <a
              key={name}
              href={'#' + name.toLowerCase()}
              aria-current={current === name.toLowerCase() ? 'location' : undefined}
            >
              {name}
            </a>
          ))}
        </div>
        <a href="#home" aria-label="Back to top">
          <ArrowUp />
        </a>
      </div>
      <About />
      <Skills />
      <Contact />
    </div>
  )
}
