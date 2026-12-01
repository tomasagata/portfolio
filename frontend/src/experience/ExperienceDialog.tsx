import { useEffect, useRef, useState } from 'react'
import { Award, Close, Degree, Download } from '../components/icons.tsx'
import { areas, certs, current, degrees, initials, jobs, totals } from '../content/experience.ts'
import { site } from '../site.ts'
import { type Panel } from './panels.ts'
import './ExperienceDialog.css'

const titles: Record<Panel, [eyebrow: string, title: string]> = {
  years: ['EXPERIENCE', 'Years & companies'],
  current: ['NOW', 'Current company'],
  credentials: ['CREDENTIALS', 'Degrees & certifications'],
  stack: ['SKILLS', 'Roles & stack: where I used each tool'],
}

const pad = (n: number) => String(n).padStart(2, '0')

export function DownloadCv({ className = '' }: { className?: string }) {
  return (
    <a className={`btn btn-secondary download-cv ${className}`} href={site.cvUrl} download>
      <Download />
      Download CV (PDF)
    </a>
  )
}

/* ---------- Years & companies: snap-scrolling timeline ---------- */
function YearsPanel() {
  const [active, setActive] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)

  const goTo = (i: number) =>
    scroller.current?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const onScroll = () => {
    const el = scroller.current
    if (!el?.clientHeight) return
    const i = Math.max(0, Math.min(jobs.length - 1, Math.round(el.scrollTop / el.clientHeight)))
    if (i !== active) setActive(i)
  }

  return (
    <div className="xp-years">
      <aside className="xp-rail">
        <div className="xp-rail-totals">
          <span>
            <strong className="xp-big">{totals.years}</strong> years
          </span>
          <span>
            <strong className="xp-mid">{totals.companies}</strong> companies
          </span>
        </div>
        <div className="xp-rail-list" role="group" aria-label="Companies">
          {jobs.map((j, i) => (
            <button
              type="button"
              key={i}
              className="xp-rail-item"
              aria-current={i === active ? 'step' : undefined}
              onClick={() => goTo(i)}
            >
              <span className="xp-rail-n">{pad(i + 1)}</span>
              <span className="xp-rail-text">
                <span className="xp-rail-company">{j.company}</span>
                <span>
                  {j.dates} · {j.length}
                </span>
              </span>
            </button>
          ))}
        </div>
        <span className="xp-rail-hint">Scroll, or use the dots, to move one company at a time.</span>
      </aside>

      <div className="xp-timeline" ref={scroller} onScroll={onScroll}>
        {jobs.map((j, i) => (
          <article className="xp-job" key={i}>
            <div className="xp-job-head">
              <div className="xp-job-id">
                <span className="xp-logo xp-logo-lg" aria-hidden="true">
                  {initials(j.company)}
                </span>
                <div>
                  <h3>{j.company}</h3>
                  <div className="xp-job-role">{j.role}</div>
                </div>
              </div>
              <div className="xp-job-when">
                <span>
                  {j.dates} · {j.length}
                </span>
                <span className="muted">
                  {pad(i + 1)} / {pad(jobs.length)}
                </span>
              </div>
            </div>
            {j.about && <p className="xp-job-summary">{j.about}</p>}
            <div className="xp-job-cols">
              {j.summary && (
                <div>
                  <h4 className="xp-label">WHAT I DID</h4>
                  <p className="muted">{j.summary}</p>
                </div>
              )}
              <div>
                <h4 className="xp-label">RESULTS</h4>
                <ul>
                  {j.results.map((r, k) => (
                    <li key={k}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="xp-tags">
              {j.stack.map((s, k) => (
                <span className="xp-tag" key={k}>
                  {s}
                </span>
              ))}
            </div>
            <div className="xp-job-next">
              {i < jobs.length - 1 ? (
                <span>
                  Next: <strong>{jobs[i + 1].company}</strong> ↓
                </span>
              ) : (
                <span>That's the full timeline. Want it on paper? Use Download CV above.</span>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="xp-dots" role="group" aria-label="Companies, one dot each">
        <span className="xp-dots-track" style={{ height: jobs.length * 48 - 30 }} aria-hidden="true" />
        {jobs.map((j, i) => (
          <button
            type="button"
            key={i}
            className="xp-dot"
            aria-label={`Go to ${j.company}`}
            aria-current={i === active ? 'step' : undefined}
            onClick={() => goTo(i)}
          >
            <span />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------- Current company ---------- */
function CurrentPanel({ onTimeline }: { onTimeline: () => void }) {
  return (
    <div className="xp-split">
      <div className="xp-split-left xp-current-about">
        <div className="xp-job-id">
          <span className="xp-logo xp-logo-xl" aria-hidden="true">
            {initials(current.company)}
          </span>
          <div>
            <div className="xp-current-company">{current.company}</div>
            <div className="xp-current-role">{current.role}</div>
          </div>
        </div>
        <span className="badge badge-green xp-since">
          {current.since} · {current.tenure}
        </span>
        {current.about && <p className="xp-current-text">{current.about}</p>}
        <div className="xp-facts">
          {current.facts.map((f) => (
            <div className="xp-fact" key={f.k}>
              <span>{f.k}</span>
              {f.v}
            </div>
          ))}
        </div>
      </div>
      <div className="xp-split-right xp-current-now">
        <section>
          <h3 className="xp-label">WHAT I'M WORKING ON</h3>
          {current.now.length > 0
            ? current.now.map((w, i) => (
                <div className="xp-now" key={i}>
                  <div>
                    <strong>{w.title}</strong>
                    <span className="muted">{w.body}</span>
                  </div>
                  <span className="xp-status">{w.status}</span>
                </div>
              ))
            : current.results.slice(0, 4).map((r, i) => (
                <div className="xp-now" key={i}>
                  <div>
                    <span className="muted">{r}</span>
                  </div>
                </div>
              ))}
        </section>
        <section>
          <h3 className="xp-label">STACK HERE</h3>
          <div className="xp-current-tools">
            {current.tools.map((t, i) => (
              <span className="xp-current-tool" key={i}>
                <span className="xp-mark xp-mark-md">{t.mark}</span>
                {t.name}
              </span>
            ))}
          </div>
        </section>
        <button type="button" className="text-link xp-timeline-link" onClick={onTimeline}>
          See my full timeline →
        </button>
      </div>
    </div>
  )
}

/* ---------- Degrees & certifications ---------- */
function CredentialsPanel() {
  return (
    <div className="xp-split">
      <section className="xp-split-left xp-creds" aria-labelledby="xp-degrees">
        <h3 className="xp-label" id="xp-degrees">
          DEGREES
        </h3>
        {degrees.map((d, i) => (
          <div className="xp-cred" key={i}>
            <span className="xp-cred-icon">
              <Degree size={26} strokeWidth={1.7} />
            </span>
            <div className="xp-cred-body">
              <div className="xp-cred-head">
                <strong>{d.name}</strong>
                <span className="mono muted">{d.years}</span>
              </div>
              <span className="muted">{d.school}</span>
              {d.focus && <span className="xp-cred-focus">{d.focus}</span>}
            </div>
          </div>
        ))}
      </section>
      <section className="xp-split-right xp-creds" aria-labelledby="xp-certs">
        <h3 className="xp-label" id="xp-certs">
          CERTIFICATIONS
        </h3>
        {certs.length === 0 && <p className="muted">None listed yet.</p>}
        {certs.map((c, i) => (
          <div className="xp-cred" key={i}>
            <span className="xp-cred-icon">
              <Award size={26} strokeWidth={1.7} />
            </span>
            <div className="xp-cred-body">
              <div className="xp-cred-head">
                <strong>{c.name}</strong>
                {c.verifyUrl && (
                  <a className="text-link" href={c.verifyUrl} target="_blank" rel="noopener">
                    Verify ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                )}
              </div>
              <span className="muted">
                {[c.issuer, `issued ${c.year}`, c.expires].filter(Boolean).join(' · ')}
              </span>
              {c.id && <span className="mono muted xp-cred-id">ID {c.id}</span>}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}

/* ---------- Roles & stack: tool × company table ---------- */
function StackPanel() {
  return (
    <div className="xp-stack">
      <table className="xp-table">
        <caption className="sr-only">Where I used each tool</caption>
        <colgroup>
          <col className="xp-col-tool" />
          {jobs.map((_, i) => (
            <col key={i} />
          ))}
          <col className="xp-col-years" />
        </colgroup>
        <thead>
          <tr>
            <th scope="col" className="xp-th-label">
              TOOL
            </th>
            {jobs.map((j, i) => (
              <th scope="col" key={i} className="xp-th-job">
                <span>{pad(i + 1)}</span>
                {j.company}
              </th>
            ))}
            <th scope="col" className="xp-th-label xp-right">
              YEARS
            </th>
          </tr>
        </thead>
        {areas.map((a) => (
          <tbody key={a.name}>
            <tr>
              <th scope="rowgroup" colSpan={jobs.length + 2} className="xp-area">
                {a.name.toUpperCase()}
              </th>
            </tr>
            {a.tools.map((t, i) => (
              <tr key={i} className="xp-tool-row">
                <th scope="row">
                  <span className="xp-tool-name">
                    <span className="xp-mark xp-mark-sm">{t.mark}</span>
                    {t.name}
                  </span>
                </th>
                {t.usedAt.map((used, k) => (
                  <td key={k} className="xp-center">
                    <span
                      className={`xp-used${used ? ' is-used' : ''}`}
                      role="img"
                      aria-label={`${used ? 'Used' : 'Not used'} at ${jobs[k].company}`}
                    />
                  </td>
                ))}
                <td className="mono xp-right">{t.years}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

/**
 * Full-screen modal for one experience card. Which one is open comes from
 * the URL hash, so footer links like /experience#stack open it directly
 * and the back button closes it.
 */
export function ExperienceDialog({
  panel,
  onClose,
  onOpen,
}: {
  panel: Panel | null
  onClose: () => void
  onOpen: (panel: Panel) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (panel && !dialog.open) dialog.showModal()
    if (!panel && dialog.open) dialog.close()
  }, [panel])

  const [eyebrow, title] = panel ? titles[panel] : ['', '']

  return (
    <dialog
      ref={ref}
      className="xp-dialog"
      aria-labelledby="xp-dialog-title"
      // Escape closes the <dialog> natively; mirror that in the URL.
      onClose={() => panel && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {panel && (
        <>
          <header className="xp-dialog-head">
            <div className="xp-dialog-title">
              <span className="eyebrow eyebrow-sm">{eyebrow}</span>
              <h2 id="xp-dialog-title">{title}</h2>
            </div>
            <div className="xp-dialog-actions">
              {panel === 'years' && <DownloadCv className="btn-sm" />}
              <button type="button" className="xp-close" aria-label="Close and go back" onClick={onClose}>
                <Close size={18} />
              </button>
            </div>
          </header>
          <div className="xp-dialog-body">
            {panel === 'years' && <YearsPanel />}
            {panel === 'current' && <CurrentPanel onTimeline={() => onOpen('years')} />}
            {panel === 'credentials' && <CredentialsPanel />}
            {panel === 'stack' && <StackPanel />}
          </div>
        </>
      )}
    </dialog>
  )
}
