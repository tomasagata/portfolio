import { useRef, useState, type FormEvent } from 'react'
import { useNavigate, type MetaFunction } from 'react-router'
import { ChatLauncher } from '../chat/ChatLauncher.tsx'
import { ArrowRight } from '../components/icons.tsx'
import { Turnstile, type TurnstileHandle } from '../components/Turnstile.tsx'
import { TurnstileError } from '../components/turnstileScript.ts'
import { activeRoleFor, fitProfiles, fitSteps, sampleReport } from '../content/fit.ts'
import { pageMeta } from '../meta.ts'
import { ApiError, createFitReport } from './api.ts'
import { useActiveRole } from './activeRole.ts'
import { rememberReport } from './useReport.ts'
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
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const turnstile = useRef<TurnstileHandle>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const jobDescription = String(new FormData(e.currentTarget).get('job_description') ?? '')
    setPending(true)
    setError(null)
    try {
      // Usually ready by the time the job description is pasted; otherwise this waits for it.
      const token = await turnstile.current!.takeToken()
      const { slug, report } = await createFitReport(jobDescription, token)
      const saved = { slug, report, created_at: new Date().toISOString() }
      rememberReport(saved)
      setActiveRole(activeRoleFor(saved))
      navigate('/fit/report')
    } catch (err) {
      setError(
        err instanceof ApiError || err instanceof TurnstileError
          ? err.message
          : 'Something went wrong. Try again.',
      )
      setPending(false)
    }
  }

  // No job post: show the sample report.
  const showSample = () => {
    setActiveRole(activeRoleFor(sampleReport))
    navigate('/fit/report')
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

          <form className="fit-form" id="fit" onSubmit={onSubmit} aria-busy={pending}>
            <label className="eyebrow" htmlFor="jd">
              Job description
            </label>
            <textarea
              id="jd"
              name="job_description"
              className="input"
              rows={6}
              required
              minLength={50}
              maxLength={20000}
              readOnly={pending}
              placeholder="Paste the job description"
            />
            {/* Runs in the background; a box shows here only if Cloudflare needs a click. */}
            <Turnstile
              action="fit"
              appearance="interaction-only"
              className="fit-turnstile"
              ref={turnstile}
            />
            {error && (
              <p className="fit-error" role="alert">
                {error}
              </p>
            )}
            <div className="fit-form-actions">
              <button type="submit" className="btn btn-primary btn-lg" disabled={pending}>
                {pending ? 'Checking your fit…' : 'Check my fit'}
                {!pending && <ArrowRight />}
              </button>
              {pending ? (
                <span className="muted" role="status">
                  Reading the requirements and matching them to my record. This takes about 30
                  seconds.
                </span>
              ) : (
                <>
                  <span className="muted">No job post? Start from a profile:</span>
                  {fitProfiles.map((p) => (
                    <button type="button" className="chip" key={p} onClick={showSample}>
                      {p}
                    </button>
                  ))}
                </>
              )}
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
