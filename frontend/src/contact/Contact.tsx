import { useRef, useState, type FormEvent } from 'react'
import { Link, type MetaFunction } from 'react-router'
import type { RouteHandle } from '../components/Layout.tsx'
import { ArrowRight, Check, Paperclip } from '../components/icons.tsx'
import { Turnstile, type TurnstileHandle } from '../components/Turnstile.tsx'
import { TurnstileError } from '../components/turnstileScript.ts'
import { useCopy } from '../components/useCopy.ts'
import { glance, topics, type TopicId } from '../content/contact.ts'
import { sharePath } from '../content/fit.ts'
import { ApiError } from '../fit/api.ts'
import { useActiveRole } from '../fit/activeRole.ts'
import { pageMeta } from '../meta.ts'
import { site } from '../site.ts'
import { sendContactMessage } from './api.ts'
import './Contact.css'

export const meta: MetaFunction = () =>
  pageMeta({
    title: 'Contact',
    path: '/contact',
    description: `Message Tomas Agata about a role or freelance work. ${site.replyTime}`,
  })

export const handle: RouteHandle = { footer: 'compact' }

function AtAGlance() {
  return (
    <div className="card contact-glance">
      <div className="contact-glance-head">
        <span className="eyebrow eyebrow-sm">At a glance</span>
        <span className="badge badge-green">
          <span className="badge-dot" />
          OPEN TO ROLES
        </span>
      </div>
      <dl>
        {glance.map((f) => (
          <div className="contact-fact" key={f.k}>
            <dt>{f.k}</dt>
            <dd>{f.v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function Direct() {
  const { copied, copy } = useCopy()
  return (
    <div className="card contact-direct">
      <span className="eyebrow eyebrow-sm">Direct</span>
      <div className="contact-email">
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <button type="button" className="btn btn-secondary" onClick={() => copy(site.email)}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="contact-links">
        <a href={site.linkedinUrl} target="_blank" rel="noopener">
          LinkedIn ↗<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={site.githubUrl} target="_blank" rel="noopener">
          GitHub ↗<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Link to={sharePath()}>Resume ↓</Link>
      </div>
    </div>
  )
}

function Contact() {
  const { activeRole, clearActiveRole } = useActiveRole()
  const [topic, setTopic] = useState<TopicId>('role')
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Send stays disabled until the Turnstile widget shows its tick.
  const [verified, setVerified] = useState(false)
  const turnstile = useRef<TurnstileHandle>(null)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const field = (name: string) => String(form.get(name) ?? '').trim()
    setSending(true)
    setError(null)
    try {
      const token = await turnstile.current!.takeToken()
      await sendContactMessage(
        {
          topic,
          name: field('name'),
          email: field('email'),
          company: field('company'),
          message: field('message'),
          report_slug: activeRole?.slug ?? null,
        },
        token,
      )
      setSent(true)
    } catch (err) {
      setError(
        err instanceof ApiError || err instanceof TurnstileError
          ? err.message
          : 'Something went wrong. Try again.',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="contact-page">
      <header className="container contact-header">
        <span className="eyebrow">Contact</span>
        <h1>Let's talk</h1>
        <p>Send a message. {site.replyTime}</p>
      </header>

      <div className="container contact-main">
        <aside className="contact-aside">
          <AtAGlance />
          <Direct />
        </aside>

        <section className="card contact-form-card" aria-labelledby="contact-form-title">
          {sent ? (
            <div className="contact-sent" role="status">
              <span className="contact-sent-icon">
                <Check size={26} />
              </span>
              <h2 id="contact-form-title">Message sent</h2>
              <p>
                {activeRole && 'The fit report link went with it. '}Tomas usually replies within
                one business day.
              </p>
              {activeRole ? (
                <Link className="btn btn-secondary" to={sharePath(activeRole.slug)}>
                  Open resume
                </Link>
              ) : (
                <Link className="btn btn-secondary" to="/fit">
                  Check my fit for a role
                </Link>
              )}
              <button type="button" className="contact-reset" onClick={() => setSent(false)}>
                Send another message
              </button>
            </div>
          ) : (
            // Remount when the role arrives (after hydration) so the prefilled company applies.
            <form
              className="contact-form"
              onSubmit={onSubmit}
              aria-busy={sending}
              key={activeRole ? 'role' : 'plain'}
            >
              <span className="eyebrow eyebrow-sm" id="contact-form-title">
                Send a message
              </span>

              {activeRole && (
                <div className="contact-attached">
                  <Paperclip />
                  <span>
                    Attached:{' '}
                    <strong>
                      fit report for {activeRole.role} at {activeRole.company}
                    </strong>
                    , with the job description
                  </span>
                  <span className="contact-attached-count">
                    {activeRole.matched}/{activeRole.total} matched
                  </span>
                  <button type="button" className="contact-remove" onClick={clearActiveRole}>
                    Remove
                  </button>
                </div>
              )}

              <fieldset className="contact-topics">
                <legend>What's this about?</legend>
                <div>
                  {topics.map((t) => (
                    <button
                      type="button"
                      key={t.id}
                      className="contact-topic"
                      aria-pressed={topic === t.id}
                      onClick={() => setTopic(t.id)}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="contact-row">
                <div className="field">
                  <label htmlFor="cn">Name</label>
                  <input id="cn" name="name" className="input" placeholder="Jane Smith" autoComplete="name" required />
                </div>
                <div className="field">
                  <label htmlFor="ce">Work email</label>
                  <input
                    id="ce"
                    name="email"
                    type="email"
                    className="input"
                    placeholder="jane@company.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="cc">Company</label>
                <input
                  id="cc"
                  name="company"
                  className="input"
                  placeholder="Company name"
                  autoComplete="organization"
                  defaultValue={activeRole?.company}
                />
              </div>
              <div className="field">
                <label htmlFor="cm">Message</label>
                <textarea
                  id="cm"
                  name="message"
                  className="input"
                  rows={5}
                  required
                  placeholder={
                    activeRole
                      ? `Hi Tomas, I'm hiring for ${activeRole.role} and would like to set up a call.`
                      : "Hi Tomas, I'd like to talk about a role on my team."
                  }
                />
              </div>

              {error && (
                <p className="contact-error" role="alert">
                  {error}
                </p>
              )}

              <div className="contact-submit">
                <Turnstile
                  action="contact"
                  appearance="always"
                  className="contact-turnstile"
                  onTokenChange={(t) => setVerified(!!t)}
                  ref={turnstile}
                />
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={!verified || sending}
                >
                  {sending ? 'Sending…' : 'Send message'}
                  {!sending && <ArrowRight />}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}

export default Contact
