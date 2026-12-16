/**
 * schema.org `BlogPosting` for a journal article, written by the site-wide
 * Person. Built from the article's MDX frontmatter, so it only states what
 * the page shows. Pure: runs at build time from `entry-server.tsx`.
 */
import { getArticleContent } from '../content/loader'
import { localizePath, type Locale } from '../i18n/locales'
import { PERSON_ID, SITE_URL, WEBSITE_ID, articleId } from './ids'

type JsonLd = Record<string, unknown>

/** Nodes for `/journal/<slug>/`. Empty unless the article is published. */
export function articlePageJsonLd(slug: string, locale: Locale): JsonLd[] {
  const mdx = getArticleContent(slug, locale)
  if (!mdx || mdx.frontmatter.status !== 'published') return []
  const { title, date, thumbnail, seo } = mdx.frontmatter
  const pageUrl = `${SITE_URL}${localizePath(`/journal/${slug}/`, locale)}`

  const node: JsonLd = {
    '@type': 'BlogPosting',
    '@id': articleId(slug),
    headline: title,
    description: seo.description,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    inLanguage: mdx.locale,
    // Google wants a full date; month- or year-only entries leave it out.
    ...(/^\d{4}-\d{2}-\d{2}$/.test(date) && { datePublished: date }),
    ...(thumbnail && { image: `${SITE_URL}${encodeURI(thumbnail)}` }),
    author: { '@id': PERSON_ID },
    publisher: { '@id': PERSON_ID },
    isPartOf: { '@id': WEBSITE_ID },
  }
  return [node]
}
