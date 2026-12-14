import { useRef } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import type { ArticleEntry } from '../content/loader'
import { VideoStrip } from './VideoStrip'
import { useHoverPreview } from '../hooks/useHoverPreview'
import { intlLocale } from '../i18n/locales'
import { useLocale } from '../i18n/useLocale'
import { handleScrambleHover } from '../utils/scrambleText'
import { formatDuration, formatFlexibleDate } from '../utils/date'

const ROW_CLASS =
  'journal-row group flex flex-col gap-1 border-t border-white/10 py-4 lg:flex-row lg:items-baseline lg:gap-4'
const META_CLASS =
  'font-pp-neue-montreal shrink-0 text-xs tracking-wide text-gray-600 uppercase transition-colors duration-300 group-hover:text-gray-300'

/** A video entry: the usual row, with the video's strip underneath. */
function VideoRow({
  slug,
  frontmatter,
  children,
}: ArticleEntry & { children: ReactNode }) {
  const { t } = useTranslation()
  const timeRef = useRef<HTMLSpanElement>(null)
  const { strip, status } = frontmatter
  if (!strip) return null

  const className =
    'journal-row group flex flex-col gap-3 border-t border-white/10 pt-4 pb-6'
  const content = (
    <>
      <span className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-4">
        {children}
        {/* Fixed width: the time shown on hover must not rewrap the text. */}
        <span className={`${META_CLASS} tabular-nums lg:w-44 lg:text-right`}>
          {t('journal.video')} · <span ref={timeRef} aria-hidden />
          {formatDuration(strip.duration)}
        </span>
      </span>
      <VideoStrip slug={slug} {...strip} timeRef={timeRef} />
    </>
  )

  if (status === 'soon') return <div className={className}>{content}</div>

  return (
    <Link
      to={`/journal/${slug}/`}
      data-cursor-text="WATCH"
      draggable={false}
      onMouseEnter={handleScrambleHover}
      className={className}
    >
      {content}
    </Link>
  )
}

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
        // A leftover transform would keep the strips from blending with the page.
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: containerRef.current },
      })
    },
    { scope: containerRef }
  )

  return (
    <div ref={containerRef} className="w-full" onMouseMove={trackPreview}>
      <div className="flex flex-col">
        {articles.map(({ slug, frontmatter }) => {
          const { title, date, summary, status, thumbnail, strip } = frontmatter
          const text = (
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
            </>
          )

          if (strip) {
            return (
              <VideoRow key={slug} slug={slug} frontmatter={frontmatter}>
                {text}
              </VideoRow>
            )
          }

          const content = (
            <>
              {text}
              <span className={META_CLASS}>
                {t(status === 'soon' ? 'journal.soon' : 'journal.note')}
              </span>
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
