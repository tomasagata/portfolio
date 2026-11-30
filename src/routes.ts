import { index, layout, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  layout('components/Layout.tsx', [
    index('home/Home.tsx'),
    route('fit', 'fit/FitCheck.tsx'),
    route('fit/report', 'fit/FitReport.tsx'),
    route('experience', 'experience/Experience.tsx'),
    route('contact', 'contact/Contact.tsx'),
  ]),
] satisfies RouteConfig
