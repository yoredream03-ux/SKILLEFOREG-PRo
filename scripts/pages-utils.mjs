import { execSync } from 'node:child_process'

/** Normalise a base path into Vite's canonical `/<segment>/` form. */
export function normalizeBase(raw) {
  const value = (raw ?? '').trim()
  if (!value || value === '/') return '/'
  const withLeadingSlash = value.startsWith('/') ? value : `/${value}`
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`
}

/** The base path currently being built. Defaults to `/` outside Pages builds. */
export function currentBase() {
  return normalizeBase(process.env.VITE_BASE_PATH)
}

function ownerFromGitRemote() {
  try {
    const remote = execSync('git remote get-url origin', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim()
    const match = remote.match(/github\.com[:/]([^/]+)\//)
    return match?.[1]
  } catch {
    return undefined
  }
}

/**
 * The Pages site origin (`https://<owner>.github.io`). `SITE_URL` wins, then
 * the GitHub Actions environment, then the git remote, then a safe fallback.
 */
export function siteOrigin() {
  const explicit = process.env.SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/+$/, '')

  const owner =
    process.env.GITHUB_REPOSITORY_OWNER?.trim() ||
    process.env.GITHUB_REPOSITORY?.split('/')[0]?.trim() ||
    ownerFromGitRemote()

  return owner ? `https://${owner}.github.io` : 'https://yoredream03-ux.github.io'
}

/**
 * Public, indexable routes. `/dashboard` is a redirect and dynamic community
 * profiles are demo data, so neither belongs in the sitemap.
 */
export const PUBLIC_ROUTES = [
  '',
  'marketplace',
  'my-skills',
  'builder',
  'community',
  'analytics',
  'copy',
  'settings',
  'profile',
  'notifications',
  'help',
]
