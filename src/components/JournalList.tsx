import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import type { ArticleEntry } from '../content/loader'
import { useHoverPreview } from '../hooks/useHoverPreview'
import { intlLocale } from '../i18n/locales'
import { useLocale } from '../i18n/useLocale'
import { handleScrambleHover } from '../utils/scrambleText'
import { formatFlexibleDate } from '../utils/date'

const ROW_CLASS =
  'journal-row group flex flex-col gap-1 border-t border-white/10 py-4 lg:flex-row lg:items-baseline lg:gap-4'
const META_CLASS =
  'font-pp-neue-montreal shrink-0 text-xs tracking-wide text-gray-600 uppercase transition-colors duration-300 group-hover:text-gray-300'

/** Journal entries as dated rows, used by the journal and home pages. */
export function JournalList({ articles }: { articles: ArticleEntry[] }) {
  const { t } = useTranslation()
  const locale = useLocale()
  const containerRef = useRef<HTMLDivElement>(null)
  const { preview, showPreview, hidePreview, trackPreview } = useHoverPreview()

  useGSAP(
    () => {
      gsap.from('.journal-row', {
        autoAlpha: 0,
        y: 10,
        stagger: 0.05,
        scrollTrigger: { trigger: containerRef.current },
      })
    },
    { scope: containerRef }
  )

  return (
    <div ref={containerRef} className="w-full" onMouseMove={trackPreview}>
      <div className="flex flex-col">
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
