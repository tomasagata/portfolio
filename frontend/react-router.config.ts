import type { Config } from '@react-router/dev/config'

export default {
  // Keep the existing src/ layout instead of the default app/ directory.
  appDirectory: 'src',
  // No runtime server: build static HTML for every route (served by Cloudflare Pages).
  ssr: false,
  // Every static route, plus the sample share link (/r/:slug is dynamic).
  prerender: ({ getStaticPaths }) => [...getStaticPaths(), '/r/sample'],
} satisfies Config
