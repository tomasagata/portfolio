import type { MetaDescriptor } from 'react-router'
import { site } from './site.ts'

/**
 * Title, description, canonical URL and social tags for one page.
 * A route's `meta` replaces its parents', so every route returns the full set.
 */
export function pageMeta({
  title,
  path = '/',
  description = site.description,
}: {
  title?: string
  path?: string
  description?: string
} = {}): MetaDescriptor[] {
  const fullTitle = title ? `${title} · ${site.name}` : site.name
  const url = new URL(path, site.url).href
  return [
    { title: fullTitle },
    { name: 'description', content: description },
    { tagName: 'link', rel: 'canonical', href: url },
    { property: 'og:type', content: 'website' },
    { property: 'og:url', content: url },
    { property: 'og:title', content: fullTitle },
    { property: 'og:description', content: description },
    { name: 'twitter:card', content: 'summary' },
  ]
}
