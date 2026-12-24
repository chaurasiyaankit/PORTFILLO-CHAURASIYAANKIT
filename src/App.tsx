import { useState } from 'react'
import { ArrowDown, ArrowUpRight, ArrowUp } from 'lucide-react'
import { projects, DOMAINS } from './data'
import '@fontsource/instrument-serif/latin-400-italic.css'
import { Showcase } from './Showcase'
import resume from './assets/RESUME_MAIN.pdf'
import '@fontsource-variable/inter/index.css'

const email = 'ankitchaurasiya0841@gmail.com'
const socials = [
  ['GitHub', 'https://github.com/chaurasiyaankit'],
  ['LinkedIn', 'https://www.linkedin.com/in/chaurasiyaankit/'],
  ['Instagram', 'https://www.instagram.com/a.nnn.kk'],
]
function Contact() {
  const [status, setStatus] = useState('')
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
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
          if (!(await response.json()).success) throw Error()
          form.reset()
          setStatus('Thanks, your message was sent.')
        } catch {
          setStatus('Couldn’t send. Please use the email link instead.')
        }
      }}
    >
      {['Name', 'Email', 'Subject'].map((label) => (
        <input
          key={label}
          required
          type={label === 'Email' ? 'email' : 'text'}
          name={label.toLowerCase()}
          placeholder={label}
          aria-label={label}
        />
      ))}
      <textarea required name="message" aria-label="Message" placeholder="Message" />
      <button className="pill" disabled={status === 'Sending…'}>
        Send message <ArrowUpRight />
      </button>
      <p role="status">{status}</p>
    </form>
  )
}
export default function App() {
  return (
    <>
      <main>
        <Showcase />
        <section id="work">
          <h2>
            Selected work<sup>(03)</sup>
          </h2>
          {projects.map((p) => (
            <article key={p.id}>
              <img loading="lazy" src={p.image} alt={p.name + ' interface'} />
              <div>
                <small>
                  {p.id}　/　{p.category}
                </small>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <p className="stack">{p.techStack.join(' · ')}</p>
                {p.liveUrl && <a href={p.liveUrl}>Live site ↗</a>}
                {p.githubUrl && <a href={p.githubUrl}>GitHub ↗</a>}
              </div>
            </article>
          ))}
        </section>
        <section id="about">
          <h2>About me</h2>
          <div>
            <p>
              I study computer science with a focus on data science at the Oriental Institute of
              Science &amp; Technology in Bhopal. I’m looking for an internship in software
              engineering, AI or data.
            </p>
            <p>
              I won first place in AgriTech at the BGI Hackathon with MKISANS, a marketplace where
              farmers can list crops and sell directly to customers.
            </p>
            <a className="pill" href={resume} download="Ankit-Chaurasiya-Resume.pdf">
              Download résumé <ArrowDown />
            </a>
          </div>
        </section>
        <section id="skills">
          <h2>Skills</h2>
          {DOMAINS.map((d) => (
            <details key={d.title}>
              <summary>{d.title}</summary>
              <p>{d.skills.join(' · ')}</p>
            </details>
          ))}
        </section>
      </main>
      <footer id="contact">
        <div>
          <h2>Let’s talk</h2>
          <a href={'mailto:' + email}>{email}</a>
          <p>
            {socials.map(([name, url]) => (
              <a key={name} href={url}>
                {name} ↗
              </a>
            ))}
          </p>
        </div>
        <Contact />
        <a href="#home">
          Back to top <ArrowUp />
        </a>
      </footer>
    </>
  )
}
