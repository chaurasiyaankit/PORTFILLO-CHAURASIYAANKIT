import { projects } from './data'
import { Chapters } from './Chapters'
import '@fontsource/instrument-serif/latin-400-italic.css'
import { Showcase } from './Showcase'
import '@fontsource-variable/inter/index.css'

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
              <img
                width="1200"
                height={p.height}
                loading="lazy"
                src={p.image}
                alt={p.name + ' interface'}
              />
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
      </main>
      <Chapters />
    </>
  )
}
