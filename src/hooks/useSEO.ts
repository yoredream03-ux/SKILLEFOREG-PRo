import { useEffect } from 'react'
import { appEnv } from '@/lib/env'

interface SeoInput {
  readonly title: string
  readonly description: string
  /** Canonical path, e.g. `/pricing`. Defaults to the current location. */
  readonly path?: string
  /** Mark the page as non-indexable and remove any canonical URL. */
  readonly noindex?: boolean
}

function upsertMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertCanonical(url: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.appendChild(link)
  }
  link.href = url
}

/**
 * Prefix an app-relative path with Vite's base path. On GitHub Pages the app
 * lives under `/SKILLEFOREG-PRO/`, so a canonical for `/marketplace` must be
 * `/SKILLEFOREG-PRO/marketplace`. The base is `/` for other hosts.
 */
function withBase(path: string): string {
  if (!path.startsWith('/')) return path
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL.slice(0, -1)
    : import.meta.env.BASE_URL
  return `${base}${path}` || '/'
}

/** Keeps document title and social/SEO metadata in sync with the active route. */
export function useSEO({ title, description, path, noindex = false }: SeoInput) {
  useEffect(() => {
    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow')

    if (noindex) {
      document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.remove()
      return
    }

    // When no explicit path is given, `window.location.pathname` already
    // contains the base prefix. Explicit paths are app-relative and need it.
    const canonicalPath = path ? withBase(path) : window.location.pathname
    upsertCanonical(new URL(canonicalPath, appEnv.url).toString())
  }, [title, description, path, noindex])
}
