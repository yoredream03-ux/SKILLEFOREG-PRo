import { useEffect } from 'react'
import { appEnv } from '@/lib/env'

interface SeoInput {
  readonly title: string
  readonly description: string
  /** Canonical path, e.g. `/pricing`. Defaults to the current location. */
  readonly path?: string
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

/** Keeps document title and social/SEO metadata in sync with the active route. */
export function useSEO({ title, description, path }: SeoInput) {
  useEffect(() => {
    document.title = title
    upsertMeta('name', 'description', description)
    upsertMeta('property', 'og:title', title)
    upsertMeta('property', 'og:description', description)
    upsertMeta('name', 'twitter:title', title)
    upsertMeta('name', 'twitter:description', description)

    const canonicalPath = path ?? window.location.pathname
    upsertCanonical(new URL(canonicalPath, appEnv.url).toString())
  }, [title, description, path])
}
