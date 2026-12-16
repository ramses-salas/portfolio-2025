import type { ComponentType } from 'react'
import type { MDXProps } from 'mdx/types'
import { DEFAULT_LOCALE, type Locale } from '../i18n/locales'
import { parseFlexibleDate } from '../utils/date'

export interface SeoFrontmatter {
  title: string
  description: string
}

export interface ProjectInfoFrontmatter {
  header: string
  /** Strings may use `[label](url)` links and `*emphasis*`. */
  list: string[]
}

export interface ProjectFrontmatter {
  title: string
  info: ProjectInfoFrontmatter[]
  seo: SeoFrontmatter
}

export interface PageFrontmatter {
  seo: SeoFrontmatter
}

export type ArticleStatus = 'draft' | 'soon' | 'published'

export interface VideoClip {
  /** Length in seconds. */
  duration: number
  /** Where the subject starts and ends across the picture, from 0 to 1. */
  from?: number
  to?: number
}

/** Files come from `scripts/make-strip.js`, in `public/journal/<slug>/`. */
export interface VideoStripFrontmatter extends VideoClip {
  /** The videos of a joined strip (`scripts/join-strips.js`), in order. */
  clips?: VideoClip[]
}

export interface ArticleFrontmatter {
  title: string
  /**
   * When the work was done: an ISO 8601 date ("2026-11-15"), a month
   * ("2026-11") or a year ("2026").
   */
  date: string
  /**
   * When the article went online, as a full date, if later than `date`. The
   * article page then shows both; the list shows and sorts by `date` only.
   */
  published?: string
  summary: string
  /**
   * `soon` articles are listed but not linked until they are `published`.
   * `draft` ones only exist in development, not in the production build.
   */
  status: ArticleStatus
  /** Image shown when the entry is hovered in the list. */
  thumbnail?: string
  /** Makes this a video entry, shown as a strip of its frames. */
  strip?: VideoStripFrontmatter
  seo: SeoFrontmatter
}

export type PageName = 'home' | 'about' | 'archive' | 'events' | 'journal'

interface MdxModule<Frontmatter> {
  default: ComponentType<MDXProps>
  frontmatter: Frontmatter
}

export interface MdxDocument<Frontmatter> {
  Content: ComponentType<MDXProps>
  frontmatter: Frontmatter
  /** The language this document is written in: the default one when the requested translation is missing. */
  locale: Locale
}

// Eager so lookups stay synchronous. Files live outside `src/`, in `content/`.
const projectModules = import.meta.glob<MdxModule<ProjectFrontmatter>>(
  '/content/projects/*/*.mdx',
  { eager: true }
)
const pageModules = import.meta.glob<MdxModule<PageFrontmatter>>(
  '/content/pages/*/*.mdx',
  { eager: true }
)
const articleModules = import.meta.glob<MdxModule<ArticleFrontmatter>>(
  '/content/articles/*/*.mdx',
  { eager: true }
)

function resolve<Frontmatter>(
  modules: Record<string, MdxModule<Frontmatter>>,
  directory: string,
  name: string,
  locale: Locale
): MdxDocument<Frontmatter> | undefined {
  const translated = modules[`/content/${directory}/${name}/${locale}.mdx`]
  const module =
    translated ?? modules[`/content/${directory}/${name}/${DEFAULT_LOCALE}.mdx`]
  return (
    module && {
      Content: module.default,
      frontmatter: module.frontmatter,
      locale: translated ? locale : DEFAULT_LOCALE,
    }
  )
}

/**
 * The MDX document for a project, falling back to the default locale when the
 * requested translation is missing. `undefined` for a slug with no document.
 */
export function getProjectContent(
  slug: string,
  locale: Locale
): MdxDocument<ProjectFrontmatter> | undefined {
  return resolve(projectModules, 'projects', slug, locale)
}

export function getPageContent(
  page: PageName,
  locale: Locale
): MdxDocument<PageFrontmatter> | undefined {
  return resolve(pageModules, 'pages', page, locale)
}

export function getArticleContent(
  slug: string,
  locale: Locale
): MdxDocument<ArticleFrontmatter> | undefined {
  const document = resolve(articleModules, 'articles', slug, locale)
  const isDraft = document?.frontmatter.status === 'draft'
  return isDraft && import.meta.env.PROD ? undefined : document
}

/**
 * The publication date to show next to `date`, as a month ("2026-12"), or
 * `undefined` when there is none or it falls in the same month as `date`.
 */
export function documentedMonth(frontmatter: ArticleFrontmatter) {
  const month = frontmatter.published?.slice(0, 7)
  return month && month !== frontmatter.date.slice(0, 7) ? month : undefined
}

export interface ArticleEntry {
  slug: string
  frontmatter: ArticleFrontmatter
}

/**
 * Every article (no drafts in production), newest first by `date`. Slugs come from the `content/articles/<slug>`
 * folders; a locale without a translation falls back to the default language.
 */
export function getArticles(locale: Locale): ArticleEntry[] {
  const slugs = new Set(
    Object.keys(articleModules).map((path) => path.split('/')[3])
  )
  return [...slugs]
    .flatMap((slug) => {
      const document = getArticleContent(slug, locale)
      return document ? [{ slug, frontmatter: document.frontmatter }] : []
    })
    .sort(
      (a, b) =>
        parseFlexibleDate(b.frontmatter.date) -
        parseFlexibleDate(a.frontmatter.date)
    )
}

export const ARTICLE_SORTS = ['date', 'documented', 'title'] as const
export type ArticleSort = (typeof ARTICLE_SORTS)[number]

/**
 * The articles in another order: `date` and `documented` newest first (an
 * article without `published` counts as documented on its `date`), `title`
 * from A to Z. `reverse` flips it.
 */
export function sortArticles(
  articles: ArticleEntry[],
  sort: ArticleSort,
  reverse: boolean,
  locale: Locale
): ArticleEntry[] {
  const time = (entry: ArticleEntry) =>
    parseFlexibleDate(
      sort === 'documented'
        ? (entry.frontmatter.published ?? entry.frontmatter.date)
        : entry.frontmatter.date
    )
  const sorted = [...articles].sort((a, b) =>
    sort === 'title'
      ? a.frontmatter.title.localeCompare(b.frontmatter.title, locale)
      : time(b) - time(a)
  )
  return reverse ? sorted.reverse() : sorted
}

export const ARTICLE_TYPES = ['note', 'video'] as const
export type ArticleType = (typeof ARTICLE_TYPES)[number]

/** A `video` entry has a strip of frames; everything else is a `note`. */
export const articleType = (frontmatter: ArticleFrontmatter): ArticleType =>
  frontmatter.strip ? 'video' : 'note'
