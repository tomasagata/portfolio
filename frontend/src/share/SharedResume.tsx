import { useState, type CSSProperties } from 'react'
import { Link, useParams, useSearchParams, type MetaFunction } from 'react-router'
import { ArrowLeft, CheckSquare, Download, Printer } from '../components/icons.tsx'
import { Logo } from '../components/Logo.tsx'
import { fitStatuses, sampleShareSlug, sharePath } from '../content/fit.ts'
import type { SavedReport, TailoredResume } from '../fit/api.ts'
import { longDate, monthRange, yearRange } from '../fit/format.ts'
import { StatusBadge } from '../fit/StatusBadge.tsx'
import { useReport } from '../fit/useReport.ts'
import { pageMeta } from '../meta.ts'
import { site } from '../site.ts'
import './SharedResume.css'

const year = new Date().getFullYear() // baked in at build time, like the site footer
const host = new URL(site.url).host

export const meta: MetaFunction = ({ params }) => [
  ...pageMeta({ title: 'Relevant experience', path: sharePath(params.slug) }),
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
function WebResume({ resume }: { resume: TailoredResume }) {
  return (
    <article className="share-paper">
      <header className="share-paper-head">
        <h1>{site.name}</h1>
        <span className="share-headline">{resume.headline}</span>
        <span className="share-contact">
          {resume.city} · {site.email} · <Link to="/">{host}</Link> ·{' '}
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
        {resume.relevant.map((r, i) => (
          <div className="share-role" key={i}>
            <div className="share-role-head">
              <strong>
                {r.title} · {r.company}
              </strong>
              <span className="mono muted">{monthRange(r.start, r.end)}</span>
            </div>
            <ul>
              {r.bullets.map((b, k) => (
                <li key={k}>{b}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {resume.earlier.length > 0 && (
        <section>
          <h2>EARLIER EXPERIENCE</h2>
          <div className="share-earlier">
            {resume.earlier.map((e, i) => (
              <div key={i}>
                <span>
                  {e.title} · {e.company}
                </span>
                <span className="mono muted">{e.duration}</span>
              </div>
            ))}
          </div>
        </section>
      )}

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
          <h2>EDUCATION AND LANGUAGES</h2>
          <p>
            {resume.education.map((e, i) => (
              <span key={i}>
                {e.degree}, {e.school}, {yearRange(e.start, e.end)}
                <br />
              </span>
            ))}
            {resume.languages.join(', ')}
          </p>
        </section>
      </div>

      {resume.apps.length > 0 && (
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
      )}

      <footer className="share-paper-foot">
        Selected from Tomas's full career record for this role.{' '}
        <Link to="/experience">See the full record ↗</Link>
      </footer>
    </article>
  )
}

/* ---------- PDF view: the exact pages that download and print ---------- */
function PdfFooter({ saved, page }: { saved: SavedReport; page: number }) {
  return (
    <div className="pdf-foot">
      <span>
        Relevant experience for {saved.report.company}, {longDate(saved.created_at)} · Live version
        and apps:{' '}
        <Link to={sharePath(saved.slug)}>
          {host}
          {sharePath(saved.slug)}
        </Link>
      </span>
      <span>{page} / 2</span>
    </div>
  )
}

const fileName = ({ role, company }: { role: string; company: string }) =>
  `${site.name}_${company}_${role}.pdf`.replace(/[^\w.()-]+/g, '-')

function PdfResume({ saved }: { saved: SavedReport }) {
  const [zoom, setZoom] = useState(100)
  const step = (delta: number) => setZoom((z) => Math.min(150, Math.max(50, z + delta)))
  const { resume } = saved.report

  return (
    <div className="pdf-viewer">
      <div className="pdf-bar">
        <span className="pdf-file">{fileName(saved.report)}</span>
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
              {resume.city} · <a href={`mailto:${site.email}`}>{site.email}</a> ·{' '}
              <Link to="/">{host}</Link> ·{' '}
              <a href={site.linkedinUrl}>{site.linkedinUrl.replace(/^https:\/\/(www\.)?/, '')}</a> ·{' '}
              <a href={site.githubUrl}>{site.githubUrl.replace(/^https:\/\//, '')}</a>
            </span>
          </div>

          <div className="pdf-section">
            <span className="pdf-label">SUMMARY</span>
            <p>{resume.summary}</p>
          </div>

          <div className="pdf-section pdf-roles">
            <span className="pdf-label pdf-rule">EXPERIENCE</span>
            {resume.relevant.map((r, i) => (
              <div className="pdf-role" key={i}>
                <div className="pdf-row">
                  <strong>
                    {r.title}, {r.company}
                  </strong>
                  <span className="pdf-dim">{monthRange(r.start, r.end)}</span>
                </div>
                <ul>
                  {r.bullets.map((b, k) => (
                    <li key={k}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <PdfFooter saved={saved} page={1} />
        </div>

        <div className="pdf-page">
          {resume.earlier.length > 0 && (
            <div className="pdf-section pdf-tight">
              <span className="pdf-label pdf-rule">EARLIER EXPERIENCE</span>
              {resume.earlier.map((e, i) => (
                <div className="pdf-row" key={i}>
                  <span>
                    {e.title}, {e.company}
                  </span>
                  <span className="pdf-dim">{yearRange(e.start, e.end)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="pdf-section pdf-tight">
            <span className="pdf-label pdf-rule">SKILLS</span>
            {resume.skill_groups.map((g) => (
              <div key={g.label}>
                <strong>{g.label}:</strong> {g.items.join(', ')}
              </div>
            ))}
          </div>

          <div className="pdf-section pdf-tight">
            <span className="pdf-label pdf-rule">EDUCATION AND LANGUAGES</span>
            {resume.education.map((e, i) => (
              <div className="pdf-row" key={i}>
                <span>
                  {e.degree}, {e.school}
                </span>
                <span className="pdf-dim">{yearRange(e.start, e.end)}</span>
              </div>
            ))}
            <div>
              <strong>Languages:</strong> {resume.languages.join(', ')}
            </div>
          </div>

          {resume.apps.length > 0 && (
            <div className="pdf-section pdf-tight">
              <span className="pdf-label pdf-rule">LIVE APPS</span>
              {resume.apps.map((a, i) => (
                <div key={i}>
                  <strong>{a.name}</strong>: shows {a.shows.join(', ')}.{' '}
                  <a href={a.url}>{a.url.replace(/^https?:\/\//, '')}</a>
                </div>
              ))}
            </div>
          )}

          <PdfFooter saved={saved} page={2} />
        </div>
      </div>
    </div>
  )
}

/** Top bar: the fit report summary, the title and the view switcher. */
function ShareTop({ saved, pdf }: { saved: SavedReport; pdf: boolean }) {
  const { slug, report } = saved
  const reportLink = slug === sampleShareSlug ? '/fit/report' : `/fit/report?r=${slug}`

  return (
    <div className="share-top">
      <Link className="share-report" to={reportLink}>
        <span className="share-report-icon">
          <CheckSquare size={20} />
        </span>
        <span className="share-report-text">
          <span className="eyebrow eyebrow-sm">Fit report for this role</span>
          <strong>{report.headline}</strong>
        </span>
        <span className="share-report-counts">
          {fitStatuses.map((status) => (
            <StatusBadge key={status} status={status} count={String(report.counts[status])} />
          ))}
        </span>
        <span className="share-report-back">
          <ArrowLeft />
          See the fit report
        </span>
      </Link>

      <div className="share-toolbar">
        <Logo label={`${site.name} logo`} />
        <div className="share-title">
          <strong>
            Relevant experience for {report.role} at {report.company}
          </strong>
          <span className="mono muted">prepared {longDate(saved.created_at)}</span>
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
  )
}

/**
 * What a hiring manager opens from a share link: the fit report summary,
 * then the tailored resume as a web page or as the PDF that gets forwarded.
 */
function SharedResume() {
  const { slug = sampleShareSlug } = useParams()
  const [params] = useSearchParams()
  const pdf = params.get('view') === 'pdf'
  const state = useReport(slug)

  return (
    <div className="share-page">
      {state.status === 'ready' ? (
        <>
          <ShareTop saved={state.saved} pdf={pdf} />
          {pdf ? <PdfResume saved={state.saved} /> : <WebResume resume={state.saved.report.resume} />}
        </>
      ) : (
        <article className="share-paper" aria-live="polite">
          <header className="share-paper-head">
            <h1>{state.status === 'loading' ? 'Loading…' : "This link doesn't work"}</h1>
            {state.status === 'error' && (
              <span className="share-contact">
                {state.error.message} <Link to="/experience">See Tomas's full career record</Link>
              </span>
            )}
          </header>
        </article>
      )}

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
