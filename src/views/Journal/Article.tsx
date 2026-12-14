import { isValidElement, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import type { MDXComponents } from 'mdx/types'
import { getArticleContent } from '../../content/loader'
import { mdxComponents } from '../../content/mdxComponents'
import { intlLocale } from '../../i18n/locales'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'
import { formatFlexibleDate } from '../../utils/date'
import { handleScrambleHover } from '../../utils/scrambleText'
import { ArticleNav } from './ArticleNav'

type Children = { children?: ReactNode }
type ScrollToTop = (y: number, options?: { immediate?: boolean }) => void

/** Plain text of rendered MDX, which may contain nested emphasis or code. */
function textOf(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<Children>(node)) return textOf(node.props.children)
  return typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : ''
}

/** URL-friendly id for a heading: "Ámbito local" becomes "ambito-local". */
function headingId(children: ReactNode): string {
  return textOf(children)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// Long-form prose styling, on top of the components every MDX file gets.
const articleComponents: MDXComponents = {
  ...mdxComponents,
  h2: ({ children }: Children) => (
    <h2
      id={headingId(children)}
      className="mt-10 mb-4 text-2xl font-semibold text-white"
    >
      {children}
    </h2>
  ),
  h3: ({ children }: Children) => (
    <h3 className="mt-8 mb-3 text-xl font-semibold text-white">{children}</h3>
  ),
  p: ({ children }: Children) => (
    <p className="mb-4 text-base leading-relaxed font-[100]">{children}</p>
  ),
  pre: ({ children }: Children) => (
    <pre className="mb-4 overflow-x-auto bg-white/5 p-4 text-sm">
      {children}
    </pre>
  ),
  code: ({ children }: Children) => (
    <code className="font-mono text-sm">{children}</code>
  ),
  ul: ({ children }: Children) => (
    <ul className="mb-5 ml-10 list-disc">{children}</ul>
  ),
  table: ({ children }: Children) => (
    <table className="mb-4 border-collapse overflow-x-auto border border-gray-700">
      <thead className="bg-gray-800">
        <tr>
          <th className="px-4 py-2 text-left text-white">Header 1</th>
          <th className="px-4 py-2 text-left text-white">Header 2</th>
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  ),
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
        </span>
        <h1 className="article-heading font-syne text-stroke-gray-300 text-stroke-1 text-4xl text-transparent lg:text-5xl">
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
