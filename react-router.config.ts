import type { Config } from '@react-router/dev/config'

export default {
  // Keep the existing src/ layout instead of the default app/ directory.
  appDirectory: 'src',
  // No runtime server: build static HTML for every route (served by Cloudflare Pages).
  ssr: false,
  prerender: true,
} satisfies Config
