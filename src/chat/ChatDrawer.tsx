import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { chatPrompts, sampleExchange, stubAnswer } from '../content/chat.ts'
import { useActiveRole } from '../fit/activeRole.ts'
import { ArrowRight, ArrowUpRight, Close } from '../components/icons.tsx'
import { Logo } from '../components/Logo.tsx'
import { ChatContext } from './chatContext.ts'
import './Chat.css'

type Message =
  | { id: number; from: 'user'; text: string }
  | {
      id: number
      from: 'assistant'
      text: string
      app?: { name: string; url: string }
      source?: string
    }

const initialMessages: Message[] = [
  { id: 0, from: 'user', text: sampleExchange.question },
  {
    id: 1,
    from: 'assistant',
    text: sampleExchange.answer,
    app: sampleExchange.app,
    source: sampleExchange.source,
  },
]

function MessageView({ message }: { message: Message }) {
  if (message.from === 'user') {
    return <div className="chat-bubble chat-bubble-user">{message.text}</div>
  }
  return (
    <div className="chat-answer">
      <div className="chat-bubble chat-bubble-assistant">{message.text}</div>
      {message.app && (
        <div className="chat-app">
          <span className="chat-app-thumb" aria-hidden="true" />
          <div className="chat-app-text">
            <span className="chat-app-name">{message.app.name}</span>
            <span>Live app that shows this</span>
          </div>
          <a className="btn btn-primary btn-sm" href={message.app.url} target="_blank" rel="noopener">
            Try it
            <ArrowUpRight size={14} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      )}
      {message.source && <span className="chat-source">{message.source}</span>}
    </div>
  )
}

/**
 * Right-hand drawer for questions about Tomas's experience. It is a modal
 * <dialog>, so Escape, the focus trap and returning focus to the launcher
 * come from the browser. Answers are stubbed until the chat is connected
 * to the career record.
 */
export function ChatProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState(initialMessages)
  const [draft, setDraft] = useState('')
  const { activeRole } = useActiveRole()

  const openChat = () => dialogRef.current?.showModal()
  const closeChat = () => dialogRef.current?.close()

  const ask = (question: string) => {
    const text = question.trim()
    if (!text) return
    setMessages((list) => [
      ...list,
      { id: list.length, from: 'user', text },
      { id: list.length + 1, from: 'assistant', text: stubAnswer },
    ])
    setDraft('')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
  }

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  return (
    <ChatContext.Provider value={{ openChat }}>
      {children}
      <dialog
        ref={dialogRef}
        className="chat-drawer"
        aria-labelledby="chat-title"
        // A click on the dialog element itself (not its contents) is a click on the backdrop.
        onClick={(e) => e.target === e.currentTarget && closeChat()}
      >
        <div className="chat-panel">
          <header className="chat-header">
            <div className="chat-header-row">
              <div className="chat-title">
                <Logo size={28} />
                <h2 id="chat-title">Ask about Tomas's work</h2>
              </div>
              <button type="button" className="chat-close" aria-label="Close chat" onClick={closeChat}>
                <Close size={18} />
              </button>
            </div>
            {activeRole && (
              <span className="chat-context">
                using: {activeRole.role} at {activeRole.company}
              </span>
            )}
          </header>

          <div className="chat-messages" ref={listRef} aria-live="polite">
            {messages.map((m) => (
              <MessageView key={m.id} message={m} />
            ))}
          </div>

          <footer className="chat-footer">
            <div className="chat-prompts">
              {chatPrompts.map((p) => (
                <button type="button" className="chip" key={p} onClick={() => ask(p)}>
                  {p}
                </button>
              ))}
            </div>
            <form className="chat-form" onSubmit={onSubmit}>
              <label htmlFor="chat-input" className="sr-only">
                Your question
              </label>
              <input
                id="chat-input"
                className="input"
                placeholder="Ask about experience, skills, or apps"
                autoComplete="off"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="chat-send" aria-label="Send">
                <ArrowRight size={18} />
              </button>
            </form>
            <span className="chat-note">Answers come only from Tomas's career record.</span>
          </footer>
        </div>
      </dialog>
    </ChatContext.Provider>
  )
}
