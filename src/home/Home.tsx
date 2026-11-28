import { Link } from 'react-router'
import { AppsButton } from '../components/Navbar.tsx'
import { site } from '../site.ts'
import './Home.css'

const sections = [
  {
    id: 'about',
    eyebrow: 'About',
    title: 'About me',
    blurb: 'A short introduction, background and what I care about.',
  },
  {
    id: 'experience',
    eyebrow: 'Experience',
    title: 'Where I have worked',
    blurb: 'Roles, teams and the impact I had there.',
  },
  {
    id: 'achievements',
    eyebrow: 'Achievements',
    title: 'Things I am proud of',
    blurb: 'Awards, launches, talks and milestones.',
  },
  {
    id: 'contact',
    eyebrow: 'Contact',
    title: 'Get in touch',
    blurb: 'The best ways to reach me.',
  },
]

function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <span className="eyebrow">Portfolio</span>
          <h1>{site.name}</h1>
          <p className="hero-tagline">{site.tagline}</p>
          <div className="hero-actions">
            <AppsButton />
            <Link className="button-ghost" to="/#about">
              About me
            </Link>
          </div>
        </div>
      </section>

      {sections.map((s) => (
        <section className="section" id={s.id} key={s.id}>
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">{s.eyebrow}</span>
              <h2>{s.title}</h2>
              <p>{s.blurb}</p>
            </div>
            <div className="placeholder">
              <strong>Coming soon</strong>
              <span>This section is ready for content.</span>
            </div>
          </div>
        </section>
      ))}
    </>
  )
}

export default Home
