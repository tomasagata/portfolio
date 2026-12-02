import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate, type MetaFunction } from 'react-router'
import type { RouteHandle } from '../components/Layout.tsx'
import { ArrowRight, Award, Degree, Expand } from '../components/icons.tsx'
import { areas, certs, current, degrees, jobs, topTools, totals } from '../content/experience.ts'
import { Brand } from './Brand.tsx'
import { pageMeta } from '../meta.ts'
import { DownloadCv, ExperienceDialog } from './ExperienceDialog.tsx'
import { isPanel, type Panel } from './panels.ts'
import './Experience.css'

export const meta: MetaFunction = () =>
  pageMeta({
    title: 'Experience',
    path: '/experience',
    description:
      'Years and companies, current role, degrees and certifications, and where Tomas used each tool.',
  })

export const handle: RouteHandle = { footer: 'minimal' }

/** Marks history entries pushed by opening a card, so closing can just go back. */
type OpenedHere = { openedHere?: boolean } | null

/** One bento card. The whole card is a link to its dialog. */
function Widget({
  panel,
  label,
  title,
  className,
  children,
}: {
  panel: Panel
  label: string
  title: string
  className: string
  children: ReactNode
}) {
  return (
    <Link
      className={`xp-widget ${className}`}
      to={{ hash: panel }}
      state={{ openedHere: true }}
      aria-haspopup="dialog"
      aria-label={`${title}, open details`}
    >
      <div className="xp-widget-head">
        <span className="eyebrow eyebrow-sm">{label}</span>
        <Expand className="xp-widget-expand" />
      </div>
      {children}
    </Link>
  )
}

function Experience() {
  const { hash, state } = useLocation()
  const navigate = useNavigate()
  const id = hash.slice(1)
  const panel = isPanel(id) ? id : null

  const closeDialog = () => {
    if ((state as OpenedHere)?.openedHere) navigate(-1)
    else navigate('/experience', { replace: true })
  }
  // Switching between dialogs keeps one history entry for the whole visit.
  const openDialog = (next: Panel) => navigate({ hash: next }, { replace: true, state })

  return (
    <div className="xp-page">
      <header className="container xp-header">
        <div>
          <span className="eyebrow">Experience</span>
          <h1>Where I've worked</h1>
        </div>
        <div className="xp-header-actions">
          <span className="muted">Open any card for the details.</span>
          <DownloadCv />
        </div>
      </header>

      <div className="container xp-main">
        <div className="xp-bento">
          <Widget panel="years" label="YEARS & COMPANIES" title="Years of experience and companies" className="xp-years-card">
            <div className="xp-totals">
              <span>
                <strong className="xp-huge">{totals.years}</strong> years
              </span>
              <span>
                <strong className="xp-large">{totals.companies}</strong> companies
              </span>
            </div>
            <div className="xp-bars">
              {jobs.map((j, i) => (
                <div className="xp-bar-row" key={i}>
                  <span className="xp-num">{String(i + 1).padStart(2, '0')}</span>
                  <div className="xp-bar-main">
                    <div className="xp-bar-label">
                      <span className="xp-bar-company">{j.company}</span>
                      <span className="mono muted">{j.dates}</span>
                    </div>
                    <div className="xp-bar-track">
                      <div className={`xp-bar-fill${j.current ? ' is-current' : ''}`} style={{ width: j.bar }} />
                    </div>
                  </div>
                  <span className="mono xp-bar-len">{j.length}</span>
                </div>
              ))}
            </div>
          </Widget>

          <div className="xp-bento-right">
            <div className="xp-bento-row">
              <Widget panel="current" label="CURRENT COMPANY" title="Current company" className="xp-current-card">
                <div className="xp-job-id">
                  <Brand className="xp-logo" logo={current.logo} fallback={current.monogram} />
                  <div className="xp-min">
                    <div className="xp-card-company">{current.company}</div>
                    <div className="muted">{current.role}</div>
                  </div>
                </div>
                <div className="xp-current-foot">
                  <span className="muted">{current.location}</span>
                  <span className="badge badge-green">{current.since}</span>
                </div>
              </Widget>

              <Widget panel="credentials" label="DEGREES & CERTS" title="Degrees and certifications" className="xp-certs-card">
                <div className="xp-cred-list">
                  {degrees.slice(0, certs.length ? 1 : 2).map((d, i) => (
                    <div className="xp-cred-line" key={i}>
                      <Degree size={22} />
                      <div className="xp-min">
                        <strong>{d.name}</strong>
                        <span>
                          {d.school} · {d.year}
                        </span>
                      </div>
                    </div>
                  ))}
                  {certs.slice(0, 2).map((c, i) => (
                    <div className="xp-cred-line" key={i}>
                      <Award size={22} />
                      <div className="xp-min">
                        <strong>{c.name}</strong>
                        <span>
                          {c.issuer} · {c.year}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Widget>
            </div>

            <Widget panel="stack" label="ROLES & STACK" title="Roles and stack" className="xp-stack-card">
              <div className="xp-roles">
                {areas.map((a) => (
                  <span className="chip" key={a.name}>
                    {a.role}
                  </span>
                ))}
              </div>
              <div className="xp-tools">
                {topTools.map((t, i) => (
                  <div className="xp-tool" key={i}>
                    <Brand className="xp-mark" logo={t.logo} fallback={t.mark} />
                    <span className="xp-tool-label">{t.name}</span>
                  </div>
                ))}
              </div>
            </Widget>
          </div>
        </div>

        <section className="xp-cta">
          <div className="xp-cta-text">
            <h2>Hiring for a specific role?</h2>
            <p>Paste the job description and see which parts of this experience match it.</p>
          </div>
          <div className="xp-cta-actions">
            <Link className="btn btn-primary" to="/fit">
              Check my fit
              <ArrowRight size={15} />
            </Link>
            <Link className="btn btn-secondary" to="/contact">
              Contact me
            </Link>
          </div>
        </section>
      </div>

      <ExperienceDialog panel={panel} onClose={closeDialog} onOpen={openDialog} />
    </div>
  )
}

export default Experience
