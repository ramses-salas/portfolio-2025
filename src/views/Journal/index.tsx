import { useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import { getArticles, getPageContent } from '../../content/loader'
import { useHoverPreview } from '../../hooks/useHoverPreview'
import { intlLocale } from '../../i18n/locales'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'
import { handleScrambleHover } from '../../utils/scrambleText'
import { formatFlexibleDate } from '../../utils/date'

type ScrollToTop = (y: number, options?: { immediate?: boolean }) => void

const ROW_CLASS =
  'journal-row group flex flex-col gap-1 border-t border-white/10 py-4 lg:flex-row lg:items-baseline lg:gap-4'
const META_CLASS =
  'font-pp-neue-montreal shrink-0 text-xs tracking-wide text-gray-600 uppercase transition-colors duration-300 group-hover:text-gray-300'

export function Journal() {
  const { t } = useTranslation()
  const locale = useLocale()
  useDocumentHead(getPageContent('journal', locale)?.frontmatter.seo)
  const { scrollTo } = useScrollbar()
  const { preview, showPreview, hidePreview, trackPreview } = useHoverPreview()
  const articles = getArticles(locale)

  useLayoutEffect(() => {
    ;(scrollTo as ScrollToTop)(0, { immediate: true })
  }, [scrollTo])

  useGSAP(() => {
    // The outlined word comes in first, as on the events page.
    gsap.from('.journal-heading', {
      y: '-20%',
      autoAlpha: 0,
      stagger: { each: 0.25, from: 'end' },
      scrollTrigger: { trigger: '.journal-header' },
    })
    gsap.from('.journal-row', {
      autoAlpha: 0,
      y: 10,
      stagger: 0.05,
      scrollTrigger: { trigger: '.journal-list' },
    })
  })

  return (
    <div
      className="flex min-h-screen w-full flex-col gap-10"
      onMouseMove={trackPreview}
    >
      {/* Same two-layer heading as the events page. */}
      <h1 className="journal-header font-syne relative mt-30 h-[12vw] w-full text-[6vw]/[6.2vw] lg:mt-40 lg:h-36 lg:text-6xl">
        <span className="journal-heading absolute top-0 left-0 z-10">
          {t('journal.front')}
        </span>{' '}
        <span className="journal-heading text-stroke-gray-300 text-stroke-1 absolute top-[40%] left-0 text-transparent">
          {t('journal.back')}
        </span>
      </h1>
      <p className="font-pp-neue-montreal text-xs text-gray-600">
        {'> ls -la ./journal --sort=date'}
        <br />
        {t('journal.total', { count: articles.length })}
      </p>

      <div className="journal-list mb-20 flex flex-col">
        {articles.map(({ slug, frontmatter }) => {
          const { title, date, summary, status, thumbnail } = frontmatter
          const content = (
            <>
              <span className={`${META_CLASS} w-28`}>
                {formatFlexibleDate(date, intlLocale(locale))}
              </span>
              <span className="flex flex-1 flex-col gap-1">
                <span className="font-pp-neue-montreal text-base font-light text-white">
                  <span data-scramble={title}>{title}</span>
                </span>
                <span className="font-pp-neue-montreal max-w-2xl text-sm font-light text-gray-500">
                  {summary}
                </span>
              </span>
              {status === 'soon' && (
                <span className={META_CLASS}>{t('journal.soon')}</span>
              )}
            </>
          )

          if (status === 'soon') {
            return (
              <div key={slug} className={`${ROW_CLASS} cursor-default`}>
                {content}
              </div>
            )
          }

          return (
            <Link
              key={slug}
              to={`/journal/${slug}/`}
              data-cursor-text="READ"
              onMouseEnter={(e) => {
                handleScrambleHover(e)
                if (thumbnail) showPreview(thumbnail)
              }}
              onMouseLeave={hidePreview}
              className={`${ROW_CLASS} transition-[padding] duration-300 hover:pl-2`}
            >
              {content}
            </Link>
          )
        })}
      </div>

      {preview}
    </div>
  )
}
