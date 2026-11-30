import { Link } from 'react-router'
import { ChatLauncher } from '../chat/ChatLauncher.tsx'
import { ArrowRight } from '../components/icons.tsx'
import { LiveDot } from '../components/LiveDot.tsx'
import { fitPreview } from '../content/fit.ts'
import { StatusBadge } from '../fit/StatusBadge.tsx'
import { site } from '../site.ts'
import './Home.css'

function Home() {
  return (
    <>
      <section className="hero dot-grid" id="about">
        <div className="hero-inner">
          <span className="badge badge-green">
            <span className="badge-dot" />
            OPEN TO ROLES
          </span>
          <h1>{site.name}</h1>
          <p className="hero-tagline">{site.tagline}</p>
          <p className="hero-intro">{site.intro}</p>
        </div>
      </section>

      <section className="container where" aria-labelledby="where">
        <span className="eyebrow">Where to go</span>
        <h2 id="where">Pick what you need</h2>
        <p className="where-lead">Each page answers one question a recruiter usually has.</p>

        <Link className="fit-card" to="/fit">
          <div className="fit-card-text">
            <span className="eyebrow">01 · Hiring for a specific role?</span>
            <span className="fit-card-title">Check my fit</span>
            <span className="fit-card-body">
              Paste your job description. Get a fit report with evidence, a resume with the relevant
              experience for the role, and a link to forward to the hiring manager.
            </span>
            <span className="fit-card-action">
              <span className="btn btn-primary btn-lg">
                Check my fit
                <ArrowRight />
              </span>
            </span>
          </div>
          <div className="fit-preview" aria-hidden="true">
            <span className="fit-preview-label">FIT REPORT · PREVIEW</span>
            {fitPreview.map((row, i) => (
              <div className="fit-preview-row" key={i}>
                <span>{row.req}</span>
                <StatusBadge status={row.status} />
              </div>
            ))}
          </div>
        </Link>

        <div className="where-grid">
          <Link className="where-card" to="/experience">
            <span className="eyebrow">02 · Experience</span>
            <span className="where-card-title">My full career record</span>
            <span className="where-card-body">
              Years and companies, my current role, degrees and certifications, and where I used
              each tool.
            </span>
            <span className="where-card-action">Open experience →</span>
          </Link>

          <a className="where-card" href={site.appsUrl} target="_blank" rel="noopener">
            <span className="where-card-head">
              <span className="eyebrow">03 · Live apps</span>
              <span className="badge badge-green badge-live">
                <LiveDot />
                LIVE
              </span>
            </span>
            <span className="where-card-title">Things I've built, running</span>
            <span className="where-card-body">
              Apps you can open and click through, each with notes on how it's built.
            </span>
            <span className="where-card-action">
              Open apps ↗<span className="sr-only"> (opens in a new tab)</span>
            </span>
          </a>

          <Link className="where-card" to="/contact">
            <span className="eyebrow">04 · Contact</span>
            <span className="where-card-title">Get in touch</span>
            <span className="where-card-body">
              Message me about a role or freelance work. {site.replyTime}
            </span>
            <span className="where-card-action">Contact me →</span>
          </Link>
        </div>
      </section>

      <ChatLauncher />
    </>
  )
}

export default Home
