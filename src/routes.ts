import { index, layout, type RouteConfig } from '@react-router/dev/routes'

export default [
  layout('components/Layout.tsx', [index('home/Home.tsx')]),
] satisfies RouteConfig
