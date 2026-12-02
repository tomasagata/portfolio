// Client for the backend's contact endpoint (backend/src/backend/api/routes/contact.py).
import { request, TURNSTILE_HEADER } from '../fit/api.ts'
import type { TopicId } from '../content/contact.ts'

export type ContactMessage = {
  topic: TopicId
  name: string
  email: string
  company: string
  message: string
  /** Share slug of the attached fit report. */
  report_slug: string | null
}

const messages: Record<number, string> = {
  403: "Couldn't verify you're human. Refresh the page and try again.",
  422: 'Check the email address, and keep the message under 5,000 characters.',
  429: 'Too many messages right now. Try again in a minute, or send an email instead.',
  503: "The message couldn't be sent. Try again, or send an email instead.",
}

/** Emails the message to Tomas. */
export function sendContactMessage(message: ContactMessage, turnstileToken: string) {
  return request<{ status: 'sent' }>(
    '/contact',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', [TURNSTILE_HEADER]: turnstileToken },
      body: JSON.stringify(message),
    },
    messages,
  )
}
