/**
 * schema.org nodes for a project page: the work itself (`VisualArtwork` for
 * installations, `CreativeWork` for web projects), created by the site-wide
 * Person, plus the events it was shown at. Built from the project config and
 * its MDX frontmatter, so it only states what the page shows. Pure: runs at
 * build time from `entry-server.tsx`.
 */
import { eventsList } from '../config/events'
import { getProjectBySlug, type Project } from '../config/projects'
import { getProjectContent } from '../content/loader'
import { localizePath, type Locale } from '../i18n/locales'
import { eventJsonLd } from './eventsJsonLd'
import { PERSON_ID, SITE_URL, projectWorkId } from './ids'

type JsonLd = Record<string, unknown>

/** `[label](https://…)` -> `https://…`; plain text -> undefined. */
const markdownLinkUrl = (text: string) =>
  text.match(/\]\((https?:[^)]+)\)/)?.[1]

/** Plain text of an info entry: `[Name](url)` -> `Name`, `*x*` -> `x`. */
const plainText = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_]/g, '')
    .trim()

function workJsonLd(project: Project, locale: Locale): JsonLd | undefined {
  const mdx = getProjectContent(project.slug, locale)
  if (!mdx) return undefined
  const info = (header: string) =>
    mdx.frontmatter.info.find((section) => section.header === header)?.list ??
    []

  const kind = info('type').map(plainText)[0]
  const tools = [...info('tools'), ...info('tech')].map(plainText)
  const website = info('links').map(markdownLinkUrl).find(Boolean)
  const pageUrl = `${SITE_URL}${localizePath(`/project/${project.slug}/`, locale)}`
  const isArtwork = project.category === 'installation'

  const node: JsonLd = {
    '@type': isArtwork ? 'VisualArtwork' : 'CreativeWork',
    '@id': projectWorkId(project.slug),
    name: mdx.frontmatter.title,
    description: mdx.frontmatter.seo.description,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    inLanguage: mdx.locale,
    image: `${SITE_URL}${encodeURI(project.thumbnail.src)}`,
    dateCreated: project.date,
    creator: { '@id': PERSON_ID },
    ...(kind && (isArtwork ? { artform: kind } : { genre: kind })),
    ...(tools.length > 0 && { keywords: tools.join(', ') }),
    ...(website && { sameAs: website }),
  }
  return Object.fromEntries(
    Object.entries(node).filter(([, value]) => value !== undefined)
  )
}

/**
 * Nodes for `/project/<slug>/`: the work, then each event it was shown at
 * (events point back to it with `workFeatured`). Empty for an unknown slug.
 */
export function projectPageJsonLd(slug: string, locale: Locale): JsonLd[] {
  const project = getProjectBySlug(slug)
  const work = project && workJsonLd(project, locale)
  if (!work) return []
  const shownAt = eventsList.filter((event) => event.project === slug)
  return [work, ...shownAt.map(eventJsonLd)]
}
