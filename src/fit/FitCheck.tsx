import type { FormEvent } from 'react'
import { useNavigate, type MetaFunction } from 'react-router'
import { ChatLauncher } from '../chat/ChatLauncher.tsx'
import { ArrowRight } from '../components/icons.tsx'
import { fitProfiles, fitSteps, sampleRole } from '../content/fit.ts'
import { pageMeta } from '../meta.ts'
import { useActiveRole } from './activeRole.ts'
import './FitCheck.css'

export const meta: MetaFunction = () =>
  pageMeta({
    title: 'Check my fit',
    path: '/fit',
    description:
      'Paste a job description and get a fit report, a resume with the relevant experience for the role, and a link to forward.',
  })

function FitCheck() {
  const navigate = useNavigate()
  const { setActiveRole } = useActiveRole()

  // No analysis backend yet: any job description or profile resolves to the sample role.
  const startReport = () => {
    setActiveRole(sampleRole)
    navigate('/fit/report')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    startReport()
  }

  return (
    <>
      <section className="fit-hero dot-grid">
        <div className="fit-hero-inner">
          <span className="eyebrow">Fit check</span>
          <h1>Do I fit your role?</h1>
          <p className="fit-hero-lead">
            Paste the job description. You get a fit report, a resume with the relevant experience
            for the role, and a link to forward.
          </p>

          <form className="fit-form" id="fit" onSubmit={onSubmit}>
            <label className="eyebrow" htmlFor="jd">
              Job description
            </label>
            <textarea
              id="jd"
              className="input"
              rows={6}
              required
              placeholder="Paste the job description, or a link to the posting"
            />
            <div className="fit-form-actions">
              <button type="submit" className="btn btn-primary btn-lg">
                Check my fit
                <ArrowRight />
              </button>
              <span className="muted">No job post? Start from a profile:</span>
              {fitProfiles.map((p) => (
                <button type="button" className="chip" key={p} onClick={startReport}>
                  {p}
                </button>
              ))}
            </div>
          </form>

          <div className="fit-steps">
            {fitSteps.map((s) => (
              <div className="fit-step" key={s.n}>
                <span className="fit-step-n">{s.n}</span>
                <span className="fit-step-title">{s.title}</span>
                <span className="fit-step-body">{s.body}</span>
              </div>
            ))}
          </div>

          <p className="fit-note">
            Your report stays in the nav while you look around: open Experience or Contact and come
            back to it anytime.
          </p>
        </div>
      </section>

      <div className="fit-spacer" />
      <ChatLauncher />
    </>
  )
}

export default FitCheck
