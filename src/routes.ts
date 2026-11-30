import { index, layout, route, type RouteConfig } from '@react-router/dev/routes'

export default [
  layout('components/Layout.tsx', [
    index('home/Home.tsx'),
    route('fit', 'fit/FitCheck.tsx'),
    route('fit/report', 'fit/FitReport.tsx'),
    route('experience', 'experience/Experience.tsx'),
    route('contact', 'contact/Contact.tsx'),
  ]),
  // Share links stand alone: the hiring manager sees the resume, not the site chrome.
  route('r/:slug', 'share/SharedResume.tsx'),
] satisfies RouteConfig
