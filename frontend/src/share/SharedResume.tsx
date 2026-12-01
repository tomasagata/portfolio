import { useState, type CSSProperties } from 'react'
import { Link, useSearchParams, type MetaFunction } from 'react-router'
import { ArrowLeft, CheckSquare, Download, Printer } from '../components/icons.tsx'
import { Logo } from '../components/Logo.tsx'
import { fitReport, sampleRole, sharePath, type FitStatus } from '../content/fit.ts'
import { resume } from '../content/resume.ts'
import { StatusBadge } from '../fit/StatusBadge.tsx'
import { pageMeta } from '../meta.ts'
import { site } from '../site.ts'
import './SharedResume.css'

// Share links are stored snapshots. Until storage exists, every slug shows the sample role.
const { role, company } = sampleRole
const title = `Relevant experience for ${role} at ${company}`
const year = new Date().getFullYear() // baked in at build time, like the site footer

export const meta: MetaFunction = ({ params }) => [
  ...pageMeta({ title, path: sharePath(params.slug) }),
  // Tailored resumes are for the people they're sent to, not search engines.
  { name: 'robots', content: 'noindex' },
]

const External = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noopener">
    {children}
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
)

/* ---------- Web view: the resume as a page ---------- */
function WebResume() {
  return (
    <article className="share-paper">
      <header className="share-paper-head">
        <h1>{site.name}</h1>
        <span className="share-headline">{resume.headline}</span>
        <span className="share-contact">
          {resume.city} · {site.email} · <Link to="/">{new URL(site.url).host}</Link> ·{' '}
          <External href={site.linkedinUrl}>LinkedIn</External> ·{' '}
          <External href={site.githubUrl}>GitHub</External>
        </span>
      </header>

      <section>
        <h2>SUMMARY</h2>
        <p>{resume.summary}</p>
      </section>

      <section className="share-roles">
        <h2>RELEVANT EXPERIENCE</h2>
        {resume.relevant.slice(0, 2).map((r, i) => (
          <div className="share-role" key={i}>
            <div className="share-role-head">
              <strong>
                {r.title} · {r.company}
              </strong>
              <span className="mono muted">{r.dates}</span>
            </div>
            <ul>
              {r.bullets.map((b, k) => (
                <li key={k}>
                  {b}
                  {k === 1 && (
                    <>
                      {' '}
                      <a className="share-app-link" href={r.appUrl} target="_blank" rel="noopener">
                        live app ↗<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>EARLIER EXPERIENCE</h2>
        <div className="share-earlier">
          {resume.earlier.map((e, i) => (
            <div key={i}>
              <span>
                {e.title} · {e.company}
              </span>
              <span className="mono muted">{e.length}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="share-two-col">
        <section>
          <h2>SKILLS FOR THIS ROLE</h2>
          <div className="share-skills">
            {resume.skills.map((s, i) => (
              <span key={i}>{s}</span>
            ))}
          </div>
        </section>
        <section>
          <h2>CERTIFICATIONS AND EDUCATION</h2>
          <p>
            {resume.certification.name}, {resume.certification.year}
            <br />
            {resume.education.degree}, {resume.education.school}, {resume.education.year}
          </p>
        </section>
      </div>

      <section>
        <h2>LIVE APPS RELATED TO THIS ROLE</h2>
        <div className="share-apps">
          {resume.apps.map((a, i) => (
            <a key={i} href={a.url} target="_blank" rel="noopener">
              <span className="share-app-name">
                <span className="share-live" aria-hidden="true" />
                {a.name}
              </span>
              <span className="share-app-open">
                Open ↗<span className="sr-only"> (opens in a new tab)</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <footer className="share-paper-foot">
        Selected from Tomas's full career record for this role.{' '}
        <Link to="/experience">See the full record ↗</Link>
      </footer>
    </article>
  )
}

/* ---------- PDF view: the exact pages that download and print ---------- */
function PdfFooter({ page }: { page: number }) {
  return (
    <div className="pdf-foot">
      <span>
        Relevant experience for {company}, {resume.prepared} · Live version and apps:{' '}
        <Link to={sharePath()}>
          {new URL(site.url).host}/r/[company-role]
        </Link>
      </span>
      <span>{page} / 2</span>
    </div>
  )
}

function PdfResume() {
  const [zoom, setZoom] = useState(100)
  const step = (delta: number) => setZoom((z) => Math.min(150, Math.max(50, z + delta)))

  return (
    <div className="pdf-viewer">
      <div className="pdf-bar">
        <span className="pdf-file">{resume.fileName}</span>
        <span className="mono">1 / 2</span>
        <span className="pdf-tools">
          <button type="button" aria-label="Zoom out" onClick={() => step(-10)} disabled={zoom <= 50}>
            −
          </button>
          <span aria-live="polite">{zoom}%</span>
          <button type="button" aria-label="Zoom in" onClick={() => step(10)} disabled={zoom >= 150}>
            +
          </button>
          <button type="button" aria-label="Print" onClick={() => window.print()}>
            <Printer size={15} />
          </button>
        </span>
      </div>

      <div className="pdf-pages" style={{ '--zoom': zoom / 100 } as CSSProperties}>
        <div className="pdf-page">
          <div className="pdf-head">
            <span className="pdf-name">{site.name}</span>
            <span className="pdf-sub">{resume.headline}</span>
            <span className="pdf-contact">
              {resume.city} · <a href={`mailto:${resume.contactEmail}`}>{resume.contactEmail}</a> ·{' '}
              <Link to="/">{new URL(site.url).host}</Link> · <a href={site.linkedinUrl}>{resume.linkedin}</a> ·{' '}
              <a href={site.githubUrl}>{resume.github}</a>
            </span>
          </div>

          <div className="pdf-section">
            <span className="pdf-label">SUMMARY</span>
            <p>{resume.summaryLong}</p>
          </div>

          <div className="pdf-section pdf-roles">
            <span className="pdf-label pdf-rule">EXPERIENCE</span>
            {resume.relevant.map((r, i) => (
              <div className="pdf-role" key={i}>
                <div className="pdf-row">
                  <strong>
                    {r.title}, {r.company}
                  </strong>
                  <span className="pdf-dim">{r.pdfDates}</span>
                </div>
                <ul>
                  <li>{r.bullets[0]}</li>
                  <li>
                    {r.bullets[1]}. Live demo: <a href={r.appUrl}>{r.appLabel}</a>
                  </li>
                  <li>{r.bullets[2]}</li>
                </ul>
              </div>
            ))}
          </div>

          <PdfFooter page={1} />
        </div>

        <div className="pdf-page">
          <div className="pdf-section pdf-tight">
            <span className="pdf-label pdf-rule">EARLIER EXPERIENCE</span>
            {resume.earlier.map((e, i) => (
              <div className="pdf-row" key={i}>
                <span>
                  {e.title}, {e.company}
                </span>
                <span className="pdf-dim">{e.years}</span>
              </div>
            ))}
          </div>

          <div className="pdf-section pdf-tight">
            <span className="pdf-label pdf-rule">SKILLS</span>
            {resume.skillGroups.map((g) => (
              <div key={g.label}>
                <strong>{g.label}:</strong> {g.items}
              </div>
            ))}
          </div>

          <div className="pdf-section pdf-tight">
            <span className="pdf-label pdf-rule">CERTIFICATIONS AND EDUCATION</span>
            <div className="pdf-row">
              <span>{resume.certification.name}</span>
              <span className="pdf-dim">{resume.certification.year}</span>
            </div>
            <div className="pdf-row">
              <span>
                {resume.education.degree}, {resume.education.school}
              </span>
              <span className="pdf-dim">{resume.education.year}</span>
            </div>
          </div>

          <div className="pdf-section pdf-tight">
            <span className="pdf-label pdf-rule">LIVE APPS</span>
            {resume.apps.map((a, i) => (
              <div key={i}>
                <strong>{a.name}</strong>: {a.blurb}. <a href={a.url}>{a.label}</a>
              </div>
            ))}
          </div>

          <PdfFooter page={2} />
        </div>
      </div>
    </div>
  )
}

/**
 * What a hiring manager opens from a share link: the fit report summary,
 * then the tailored resume as a web page or as the PDF that gets forwarded.
 */
function SharedResume() {
  const [params] = useSearchParams()
  const pdf = params.get('view') === 'pdf'

  return (
    <div className="share-page">
      <div className="share-top">
        <Link className="share-report" to="/fit/report">
          <span className="share-report-icon">
            <CheckSquare size={20} />
          </span>
          <span className="share-report-text">
            <span className="eyebrow eyebrow-sm">Fit report for this role</span>
            <strong>{fitReport.headline}</strong>
          </span>
          <span className="share-report-counts">
            {(Object.keys(fitReport.counts) as FitStatus[]).map((status) => (
              <StatusBadge key={status} status={status} count={fitReport.counts[status]} />
            ))}
          </span>
          <span className="share-report-back">
            <ArrowLeft />
            Back to fit report
          </span>
        </Link>

        <div className="share-toolbar">
          <Logo label={`${site.name} logo`} />
          <div className="share-title">
            <strong>{title}</strong>
            <span className="mono muted">prepared {resume.prepared}</span>
          </div>
          <div className="share-actions">
            <div className="share-views" role="group" aria-label="View">
              <Link to="?view=pdf" aria-current={pdf ? 'page' : undefined} replace>
                PDF
              </Link>
              <Link to="?" aria-current={pdf ? undefined : 'page'} replace>
                Web view
              </Link>
            </div>
            {pdf ? (
              <>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}>
                  <Download size={15} />
                  Download PDF
                </button>
                <Link className="btn btn-secondary btn-sm" to="/contact">
                  Contact Tomas
                </Link>
              </>
            ) : (
              <>
                <Link className="btn btn-secondary btn-sm" to="?view=pdf" replace>
                  Download PDF
                </Link>
                <Link className="btn btn-primary btn-sm" to="/contact">
                  Contact Tomas
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {pdf ? <PdfResume /> : <WebResume />}

      <footer className="share-foot">
        <span suppressHydrationWarning>
          © {year} {site.name}
        </span>
        <span className="share-foot-links">
          <Link to="/">Portfolio</Link>
          <External href={site.githubUrl}>GitHub ↗</External>
          <External href={site.linkedinUrl}>LinkedIn ↗</External>
          <External href={site.appsUrl}>{`${new URL(site.appsUrl).host} ↗`}</External>
        </span>
      </footer>
    </div>
  )
}

export default SharedResume
