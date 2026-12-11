/**
 * schema.org nodes for a project page: the work itself (`VisualArtwork` for
 * installations, `CreativeWork` for web projects), created by the site-wide
 * Person, its film if it has one, plus the events it was shown at. Built from the project config and
 * its MDX frontmatter, so it only states what the page shows. Pure: runs at
 * build time from `entry-server.tsx`.
 */
import { eventsList } from '../config/events'
import { getProjectBySlug, type Project } from '../config/projects'
import { getProjectContent } from '../content/loader'
import { localizePath, type Locale } from '../i18n/locales'
import { eventJsonLd } from './eventsJsonLd'
import { PERSON_ID, SITE_URL, projectFilmId, projectWorkId } from './ids'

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
  const tools = info('tools').map(plainText)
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
    ...(filmEmbedUrl(project) && {
      video: { '@id': projectFilmId(project.slug) },
    }),
  }
  return Object.fromEntries(
    Object.entries(node).filter(([, value]) => value !== undefined)
  )
}

/**
 * Vimeo player URL of the project's film, if it can be listed as a video:
 * Google needs a full upload date, so projects dated by year alone are out.
 */
const filmEmbedUrl = ({ videoURL, date }: Project) => {
  if (!date || !/^\d{4}-\d{2}-\d{2}/.test(date)) return undefined
  const id = videoURL?.match(/^https:\/\/vimeo\.com\/(\d+)$/)?.[1]
  return id && `https://player.vimeo.com/video/${id}`
}

/** The film that plays from the project page, dated like the project. */
function filmJsonLd(project: Project, locale: Locale): JsonLd | undefined {
  const mdx = getProjectContent(project.slug, locale)
  const embedUrl = filmEmbedUrl(project)
  if (!mdx || !embedUrl) return undefined
  return {
    '@type': 'VideoObject',
    '@id': projectFilmId(project.slug),
    name: mdx.frontmatter.title,
    description: mdx.frontmatter.seo.description,
    thumbnailUrl: `${SITE_URL}${encodeURI(project.thumbnail.src)}`,
    uploadDate: project.date,
    embedUrl,
    sameAs: project.videoURL,
    creator: { '@id': PERSON_ID },
  }
}

/**
 * Nodes for `/project/<slug>/`: the work, its film, then each event it was shown at
 * (events point back to it with `workFeatured`). Empty for an unknown slug.
 */
export function projectPageJsonLd(slug: string, locale: Locale): JsonLd[] {
  const project = getProjectBySlug(slug)
  const work = project && workJsonLd(project, locale)
  if (!work) return []
  const shownAt = eventsList.filter((event) => event.project === slug)
  const film = filmJsonLd(project, locale)
  return [work, ...(film ? [film] : []), ...shownAt.map(eventJsonLd)]
}
