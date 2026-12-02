import { reactRouter } from '@react-router/dev/vite'
import { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  define: {
    // The build's month ("2026-12"), so durations on /experience match between the prerendered
    // HTML and the client. They update on the next deploy.
    __BUILD_MONTH__: JSON.stringify(new Date().toISOString().slice(0, 7)),
  },
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    // React Router handles JSX and React Refresh itself, so `react()` is not added here.
    reactRouter(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
})
