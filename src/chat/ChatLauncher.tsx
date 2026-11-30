import { ChatBubble } from '../components/icons.tsx'
import { useChat } from './chatContext.ts'
import './Chat.css'

/** Floating pill in the bottom-right corner that opens the chat drawer. */
export function ChatLauncher({
  label = 'Ask about my experience',
  highlighted = false,
}: {
  label?: string
  highlighted?: boolean
}) {
  const { openChat } = useChat()
  return (
    <button
      type="button"
      className={`chat-launcher${highlighted ? ' is-highlighted' : ''}`}
      aria-haspopup="dialog"
      onClick={openChat}
    >
      <ChatBubble size={18} />
      {label}
    </button>
  )
}
