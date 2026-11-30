import { index, layout, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  layout('components/Layout.tsx', [
    index('home/Home.tsx'),
    route('fit', 'fit/FitCheck.tsx'),
  ]),
] satisfies RouteConfig
