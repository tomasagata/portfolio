import { useEffect } from 'react'
import { Outlet, useLocation, useMatches } from 'react-router'
import { ChatProvider } from '../chat/ChatDrawer.tsx'
import Navbar from './Navbar.tsx'
import Footer, { type FooterVariant } from './Footer.tsx'

/** Routes export `handle` to pick their footer, e.g. `export const handle: RouteHandle = { footer: 'compact' }`. */
export type RouteHandle = { footer?: FooterVariant }

function useFooterVariant(): FooterVariant {
  const matches = useMatches()
  for (let i = matches.length - 1; i >= 0; i--) {
    const footer = (matches[i].handle as RouteHandle | undefined)?.footer
    if (footer) return footer
  }
  return 'full'
}

function Layout() {
  const { hash, key } = useLocation()
  const footer = useFooterVariant()

  // Scroll to "/#section" targets after navigation, or to the top otherwise.
  // Keyed on `key` so clicking the same section link twice still scrolls.
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo(0, 0)
    }
  }, [hash, key])

  return (
    <ChatProvider>
      <Navbar />
      <main className="page">
        <Outlet />
      </main>
      <Footer variant={footer} />
    </ChatProvider>
  )
}

export default Layout
