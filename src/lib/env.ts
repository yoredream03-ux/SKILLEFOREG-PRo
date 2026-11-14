/**
 * Typed, single place to read build-time environment values.
 * Only `VITE_*` variables reach the client bundle — never put secrets here.
 */
export const appEnv = {
  name: import.meta.env.VITE_APP_NAME ?? 'SkillForge OS',
  version: 'V5',
  url: import.meta.env.VITE_APP_URL ?? 'http://localhost:5173',
  analyticsEnabled: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  isDev: import.meta.env.DEV,
} as const

/** Namespace for every localStorage key owned by the app. */
export const STORAGE_PREFIX = 'skillforge:v5:'
