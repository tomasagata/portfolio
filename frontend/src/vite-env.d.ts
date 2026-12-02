interface ImportMetaEnv {
  /** Base URL of the fit-check backend. Defaults to http://localhost:8000. */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** The month the site was built, "YYYY-MM" (vite.config.ts). */
declare const __BUILD_MONTH__: string
