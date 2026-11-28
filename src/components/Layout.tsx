import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from './Navbar.tsx'
import Footer from './Footer.tsx'

function Layout() {
  const { hash, key } = useLocation()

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
    <>
      <Navbar />
      <main className="page">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

export default Layout
