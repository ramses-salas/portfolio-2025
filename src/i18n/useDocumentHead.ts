import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { localizePath, type Locale } from './locales'
import { useLocale } from './useLocale'

export const SITE_URL = 'https://ramsessalas.com'

export interface DocumentHead {
  title: string
  description?: string
  /**
   * Language of the page's content when it differs from the URL's, i.e. a
   * missing translation shown in the default language. The canonical then
   * points at that language's URL, matching the prerendered HTML.
   */
  contentLocale?: Locale
}

/**
 * Canonical path for a pathname: always with one trailing slash (`/about/`,
 * `/es/`), matching the prerendered `<route>/index.html` files and the URLs
 * the host redirects to.
 */
export function canonicalPath(pathname: string): string {
  return `${pathname.replace(/\/+$/, '')}/`
}

function upsert(
  selector: string,
  tag: 'meta' | 'link',
  attributes: Record<string, string>,
  valueAttribute: string,
  value: string
) {
  let element = document.head.querySelector<HTMLElement>(selector)
  if (!element) {
    element = document.createElement(tag)
    for (const [name, attribute] of Object.entries(attributes)) {
      element.setAttribute(name, attribute)
    }
    document.head.appendChild(element)
  }
  element.setAttribute(valueAttribute, value)
}

/**
 * Keeps `<title>`, the description and the canonical URL in sync with the
 * current route. The prerender script writes the same values into the static
 * HTML for crawlers; this hook keeps them right after client-side navigation.
 * `<html lang>` is handled by `LocaleProvider`.
 */
export function useDocumentHead(head: DocumentHead | undefined) {
  // Under the router basename this pathname has no locale prefix (`/about`
  // for both `/about` and `/es/about`), so it is re-added for the canonical.
  const { pathname } = useLocation()
  const locale = useLocale()
  const title = head?.title
  const description = head?.description
  const canonicalLocale = head?.contentLocale ?? locale

  useEffect(() => {
    if (title) document.title = title
    if (description) {
      upsert(
        'meta[name="description"]',
        'meta',
        { name: 'description' },
        'content',
        description
      )
    }
    if (title) {
      upsert(
        'link[rel="canonical"]',
        'link',
        { rel: 'canonical' },
        'href',
        `${SITE_URL}${canonicalPath(localizePath(pathname, canonicalLocale))}`
      )
    }
  }, [title, description, pathname, canonicalLocale])
}
