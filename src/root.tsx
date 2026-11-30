import type { ReactNode } from 'react'
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  type LinksFunction,
  type MetaFunction,
} from 'react-router'
import { useBlinkingFavicon } from './components/useBlinkingFavicon.ts'
import { site } from './site.ts'
import './index.css'

export const links: LinksFunction = () => [
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
  { rel: 'canonical', href: site.url },
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap',
  },
]

export const meta: MetaFunction = () => [
  { title: site.name },
  { name: 'description', content: site.description },
  { property: 'og:type', content: 'website' },
  { property: 'og:url', content: site.url },
  { property: 'og:title', content: site.name },
  { property: 'og:description', content: site.description },
  { name: 'twitter:card', content: 'summary' },
]

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

export default function App() {
  useBlinkingFavicon()
  return <Outlet />
}

export function ErrorBoundary({ error }: { error: unknown }) {
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong.'

  return (
    <main className="container">
      <h1>{message}</h1>
      <a href="/">Back to home</a>
    </main>
  )
}
