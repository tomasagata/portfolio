import { createContext, useContext } from 'react'

export type ChatControls = { openChat: () => void }

export const ChatContext = createContext<ChatControls | null>(null)

/** Opens the "Ask about Tomas's work" drawer. Only available inside the main layout. */
export function useChat(): ChatControls {
  const controls = useContext(ChatContext)
  if (!controls) throw new Error('useChat must be used inside <ChatProvider>')
  return controls
}
