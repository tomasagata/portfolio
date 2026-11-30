import type { ReactNode } from 'react'
import { Link, useNavigate, type MetaFunction } from 'react-router'
import { ChatLauncher } from '../chat/ChatLauncher.tsx'
import { Check, DashedCircle, LinkIcon, Wave } from '../components/icons.tsx'
import { absoluteUrl, useCopy } from '../components/useCopy.ts'
import {
  fitReport,
  otherAppsCount,
  roleApps,
  sampleRole,
  sharePath,
  type FitStatus,
} from '../content/fit.ts'
import { pageMeta } from '../meta.ts'
import { site } from '../site.ts'
import { useActiveRole } from './activeRole.ts'
import { StatusBadge } from './StatusBadge.tsx'
import './FitReport.css'

export const meta: MetaFunction = () => pageMeta({ title: 'Your fit report', path: '/fit/report' })

const statusIcon: Record<FitStatus, ReactNode> = {
  matched: <Check className="req-icon is-matched" size={18} />,
  adjacent: <Wave className="req-icon is-adjacent" size={18} />,
  gap: <DashedCircle className="req-icon is-gap" size={18} />,
}

/** Mini page with grey lines standing in for the generated resume. */
function ResumeThumbnail() {
  return (
    <div className="resume-thumb" aria-hidden="true">
      <div className="resume-paper">
        <i style={{ width: '60%', height: 8 }} className="is-ink" />
        <i style={{ width: '80%' }} />
        <i style={{ width: '40%' }} className="is-accent" />
        <i style={{ width: '100%', height: 4 }} />
        <i style={{ width: '92%', height: 4 }} />
        <i style={{ width: '96%', height: 4 }} />
        <i style={{ width: '40%' }} className="is-accent" />
        <i style={{ width: '100%', height: 4 }} />
        <i style={{ width: '88%', height: 4 }} />
      </div>
    </div>
  )
}

function FitReport() {
  const navigate = useNavigate()
  const { activeRole, clearActiveRole } = useActiveRole()
  const { copied, copy } = useCopy()
  // Prerendered (and direct) visits have no role yet; show the sample report.
  const { role, company } = activeRole ?? sampleRole

  const clear = () => {
    clearActiveRole()
    navigate('/fit')
  }

  return (
    <>
      <div className="container-wide">
        <div className="viewing-as">
          <span className="eyebrow eyebrow-sm">Viewing as</span>
          <strong>
            {role} at {company}
          </strong>
          <span className="muted">The whole site now adapts to this role.</span>
          <span className="viewing-as-actions">
            <Link className="text-link" to="/fit">
              Edit job description
            </Link>
            <button type="button" className="viewing-as-clear" onClick={clear}>
              Clear
            </button>
          </span>
        </div>
      </div>

      <div className="container-wide report">
        <section className="report-main" aria-labelledby="report-title">
          <div>
            <span className="eyebrow">Fit report</span>
            <h1 id="report-title">{fitReport.headline}</h1>
            <div className="report-counts">
              {(Object.keys(fitReport.counts) as FitStatus[]).map((status) => (
                <StatusBadge key={status} status={status} count={fitReport.counts[status]} />
              ))}
            </div>
          </div>

          <ul className="req-list card">
            {fitReport.requirements.map((r, i) => (
              <li className="req" key={i}>
                {statusIcon[r.status]}
                <span className="sr-only">{r.status}:</span>
                <div className="req-text">
                  <div className="req-title">{r.req}</div>
                  <div className="req-detail">{r.detail}</div>
                </div>
                {r.link && (
                  <Link className="text-link req-link" to={r.link.href}>
                    {r.link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>

        <aside className="report-aside">
          <div className="forward-card">
            <div>
              <span className="eyebrow eyebrow-sm">Ready to forward</span>
              <h2>Resume with the relevant experience for this role</h2>
            </div>
            <ResumeThumbnail />
            <span className="forward-meta">{fitReport.resumeMeta}</span>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => copy(absoluteUrl(sharePath()))}
            >
              <LinkIcon />
              {copied ? 'Link copied' : 'Copy share link'}
            </button>
            <div className="forward-actions">
              <Link className="btn btn-secondary" to={sharePath()}>
                Preview
              </Link>
              <Link className="btn btn-secondary" to={`${sharePath()}?view=pdf`}>
                Download PDF
              </Link>
            </div>
            <span className="forward-note">
              The link keeps this exact version, even after the record is updated.
            </span>
          </div>
          <Link className="text-link report-more" to="/experience">
            Need more detail? Full career record →
          </Link>
        </aside>
      </div>

      <section className="container-wide role-apps" id="apps" aria-labelledby="apps-title">
        <span className="eyebrow">Live apps</span>
        <div className="role-apps-head">
          <h2 id="apps-title">Apps that show this role's skills</h2>
          <a className="text-link" href={site.appsUrl} target="_blank" rel="noopener">
            Other apps ({otherAppsCount}) ↗<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <div className="role-apps-grid">
          {roleApps.map((app, i) => (
            <article className="role-app" key={i}>
              <div className="role-app-shot">[Screenshot]</div>
              <div className="role-app-body">
                <h3>{app.name}</h3>
                <span className="role-app-shows">shows: {app.shows}</span>
                <div className="role-app-actions">
                  <a className="btn btn-primary btn-sm" href={app.tryUrl} target="_blank" rel="noopener">
                    Try it ↗<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  <a className="btn btn-secondary btn-sm" href={app.builtUrl}>
                    How it's built
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ChatLauncher label="How does Tomas fit this role?" highlighted />
    </>
  )
}

export default FitReport
