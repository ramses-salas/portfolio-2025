import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import { JournalList } from '../../components/JournalList'
import {
  ARTICLE_SORTS,
  ARTICLE_TYPES,
  articleType,
  getArticles,
  getPageContent,
  sortArticles,
  type ArticleSort,
  type ArticleType,
} from '../../content/loader'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'

type ScrollToTop = (y: number, options?: { immediate?: boolean }) => void

const isSort = (value: string | null): value is ArticleSort =>
  ARTICLE_SORTS.includes(value as ArticleSort)
const isType = (value: string | null): value is ArticleType =>
  ARTICLE_TYPES.includes(value as ArticleType)

/** A flag in the `ls` line: green when on, gray (white on hover) when off. */
function Flag({
  active,
  onClick,
  label,
  children,
}: {
  active: boolean
  onClick: () => void
  /** Spoken name, when the flag itself says little (`-r`). */
  label?: string
  children: string
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`cursor-pointer py-1 transition-colors duration-300 ${
        active ? 'text-green-500' : 'text-gray-500 hover:text-white'
      }`}
    >
      {children}
    </button>
  )
}

export function Journal() {
  const { t } = useTranslation()
  const locale = useLocale()
  useDocumentHead(getPageContent('journal', locale)?.frontmatter.seo)
  const { scrollTo } = useScrollbar()
  // The view lives in the URL (`?type=video&sort=documented&r`), so it can
  // be linked.
  const [searchParams, setSearchParams] = useSearchParams()
  const typeParam = searchParams.get('type')
  const type: ArticleType | 'all' = isType(typeParam) ? typeParam : 'all'
  const sortParam = searchParams.get('sort')
  const sort: ArticleSort = isSort(sortParam) ? sortParam : 'date'
  const reverse = searchParams.has('r')
  const articles = sortArticles(
    getArticles(locale).filter(
      ({ frontmatter }) => type === 'all' || articleType(frontmatter) === type
    ),
    sort,
    reverse,
    locale
  )

  const setView = (view: {
    type?: ArticleType | 'all'
    sort?: ArticleSort
    reverse?: boolean
  }) => {
    const next = { type, sort, reverse, ...view }
    const params = new URLSearchParams()
    if (next.type !== 'all') params.set('type', next.type)
    if (next.sort !== 'date') params.set('sort', next.sort)
    if (next.reverse) params.set('r', '')
    setSearchParams(params, { replace: true, preventScrollReset: true })
  }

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
  })

  return (
    <div className="flex min-h-screen w-full flex-col gap-10">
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
        {'> ls -la ./journal '}
        <span role="group" aria-label={t('journal.typeFilter')}>
          {'--type='}
          {(['all', ...ARTICLE_TYPES] as const).map((option, i) => (
            <span key={option}>
              {i > 0 && '|'}
              <Flag
                active={type === option}
                onClick={() => setView({ type: option })}
              >
                {option}
              </Flag>
            </span>
          ))}
        </span>{' '}
        <span role="group" aria-label={t('journal.sortBy')}>
          {'--sort='}
          {ARTICLE_SORTS.map((option, i) => (
            <span key={option}>
              {i > 0 && '|'}
              <Flag
                active={sort === option}
                onClick={() => setView({ sort: option })}
              >
                {option}
              </Flag>
            </span>
          ))}
        </span>{' '}
        <Flag
          active={reverse}
          onClick={() => setView({ reverse: !reverse })}
          label={t('journal.reverse')}
        >
          -r
        </Flag>
        <br />
        {t('journal.total', { count: articles.length })}
      </p>

      <div className="mb-20">
        <JournalList articles={articles} />
      </div>
    </div>
  )
}
