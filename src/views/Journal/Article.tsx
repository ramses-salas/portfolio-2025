import { Children, isValidElement, useLayoutEffect, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import type { MDXComponents } from 'mdx/types'
import { documentedMonth, getArticleContent } from '../../content/loader'
import { mdxComponents } from '../../content/mdxComponents'
import { intlLocale } from '../../i18n/locales'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'
import { formatFlexibleDate } from '../../utils/date'
import { handleScrambleHover } from '../../utils/scrambleText'
import { textOf } from '../../utils/textOf'
import { Code, CodeFigure, CodePre } from '../../components/CodeBlock'
import { Flow } from '../../components/Flow'
import { Image } from '../../components/Image'
import { TimeChart } from '../../components/TimeChart'
import { ArticleNav } from './ArticleNav'

type Children = { children?: ReactNode }
type ScrollToTop = (y: number, options?: { immediate?: boolean }) => void

/** URL-friendly id for a heading: "Ámbito local" becomes "ambito-local". */
function headingId(children: ReactNode): string {
  return textOf(children)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Plain Markdown images (`![alt](src)`) go through the same WebGL shader as
 * <Image>, with thresholds suited to screenshots. `w-fit` keeps the image at
 * its natural size, capped at the column width, so a portrait screenshot
 * doesn't stretch to fill it. For other thresholds or sizes, use <Image>.
 */
function MarkdownImage({ src, alt }: ComponentProps<'img'>) {
  if (!src) return null
  return (
    <Image
      src={src}
      alt={alt}
      thresholdWhite={0.3}
      thresholdGray={0.15}
      loading="lazy"
      className="mx-auto my-8 w-fit max-w-full"
    />
  )
}

// Long-form prose styling, on top of the components every MDX file gets.
const articleComponents: MDXComponents = {
  ...mdxComponents,
  h2: ({ children }: Children) => (
    // Syne SemiBold, lowercase. The 01, 02... index comes from a CSS counter
    // in App.css (.article-body h2::before).
    <h2
      id={headingId(children)}
      className="font-syne-variable mt-12 mb-4 text-2xl font-semibold text-gray-200 lowercase lg:text-3xl"
    >
      {children}
    </h2>
  ),
  h3: ({ children }: Children) => (
    // Syne Medium, small uppercase with wide tracking: a sub-level of the h2.
    <h3 className="font-syne-variable mt-8 mb-3 text-xs font-medium tracking-[0.16em] text-gray-300 uppercase">
      {children}
    </h3>
  ),
  // Markdown puts a standalone image in its own paragraph; <Image> renders
  // divs, which can't sit inside a <p>, so such a paragraph is unwrapped.
  p: ({ children }: Children) => {
    const kids = Children.toArray(children)
    if (
      kids.length === 1 &&
      isValidElement(kids[0]) &&
      kids[0].type === MarkdownImage
    )
      return kids[0]
    return <p className="mb-4 text-base leading-relaxed">{children}</p>
  },
  Flow,
  TimeChart,
  // A short pull-out line, e.g. an observation set apart from the prose.
  blockquote: ({ children }: Children) => (
    <blockquote className="mb-6 border-l border-white/30 pl-6 text-xl text-gray-300 [&>p]:mb-0">
      {children}
    </blockquote>
  ),
  img: MarkdownImage,
  figure: CodeFigure,
  pre: CodePre,
  code: Code,
  ul: ({ children }: Children) => (
    <ul className="mb-5 ml-10 list-disc">{children}</ul>
  ),
  ol: ({ children }: Children) => (
    <ol className="mb-5 ml-10 list-decimal">{children}</ol>
  ),
  // Markdown tables (remark-gfm). The wrapper scrolls on narrow screens.
  table: ({ children }: Children) => (
    <div className="mb-6 overflow-x-auto">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children, style }: ComponentProps<'th'>) => (
    <th
      style={style}
      className="font-pp-neue-montreal border-b border-white/20 px-4 py-2 text-left text-xs font-normal tracking-wide text-gray-500 uppercase"
    >
      {children}
    </th>
  ),
  td: ({ children, style }: ComponentProps<'td'>) => {
    // ✓ and — read as yes / no marks, in the code theme's green and a grey.
    const mark = textOf(children).trim()
    const markClass =
      mark === '✓' ? 'text-[#72f088]' : mark === '—' ? 'text-gray-600' : ''
    return (
      <td
        style={style}
        className={`border-b border-white/10 px-4 py-2 ${markClass}`}
      >
        {children}
      </td>
    )
  },
}

export function Article() {
  const { slug } = useParams<{ slug: string }>()
  const { t } = useTranslation()
  const locale = useLocale()
  const { scrollTo } = useScrollbar()
  const articleRef = useRef<HTMLElement>(null)
  const mdx = slug ? getArticleContent(slug, locale) : undefined
  useDocumentHead(mdx && { ...mdx.frontmatter.seo, contentLocale: mdx.locale })

  useLayoutEffect(() => {
    ;(scrollTo as ScrollToTop)(0, { immediate: true })
  }, [scrollTo])

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.article-back', { autoAlpha: 0, x: -10 })
        gsap.from('.article-heading', {
          y: '-20%',
          autoAlpha: 0,
          stagger: 0.25,
        })

        // Each block of prose fades in as it scrolls into view. Opacity
        // rather than autoAlpha, so text further down stays reachable by
        // in-page search, keyboard and screen readers.
        const blocks = gsap.utils.toArray<HTMLElement>('.article-body > *')
        gsap.set(blocks, { opacity: 0, y: 10 })
        ScrollTrigger.batch(blocks, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, stagger: 0.1 }),
        })
      })
    },
    { dependencies: [slug], scope: articleRef, revertOnUpdate: true }
  )

  if (!mdx) return <Navigate to="/journal/" replace />

  const { Content, frontmatter } = mdx
  const documented = documentedMonth(frontmatter)

  return (
    <article
      ref={articleRef}
      className="mx-auto mb-20 flex min-h-screen w-full flex-col xl:w-5/6 xl:max-w-4xl"
    >
      {/* Fixed in the left gutter from xl up. Not sticky: #root sets overflow-x,
          which stops sticky from working. */}
      <Link
        to="/journal/"
        data-cursor-text="BACK"
        onMouseEnter={handleScrambleHover}
        className="article-back font-pp-neue-montreal mt-30 mb-10 self-start text-xs tracking-wide text-gray-500 uppercase transition-colors duration-300 hover:text-white lg:mt-40 xl:fixed xl:top-40 xl:left-5 xl:z-10 xl:m-0"
      >
        <span data-scramble={t('journal.backLink')}>
          {t('journal.backLink')}
        </span>
      </Link>
      <header className="mb-10 flex flex-col gap-3 xl:mt-40">
        <span className="article-heading font-pp-neue-montreal text-xs tracking-wide text-gray-600 uppercase">
          {formatFlexibleDate(frontmatter.date, intlLocale(locale))}
          {documented &&
            ` · ${t('journal.documented', {
              date: formatFlexibleDate(documented, intlLocale(locale)),
            })}`}
        </span>
        <h1 className="article-heading font-syne text-4xl text-white lg:text-5xl">
          {frontmatter.title}
        </h1>
        <p className="article-heading text-xl whitespace-pre-line text-gray-400 italic">
          {frontmatter.summary}
        </p>
      </header>
      <div className="article-body">
        <Content components={articleComponents} />
      </div>
      <ArticleNav key={`${locale}/${slug}`} />
    </article>
  )
}
