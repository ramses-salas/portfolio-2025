import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import { JournalList } from '../../components/JournalList'
import { getArticles, getPageContent } from '../../content/loader'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'

type ScrollToTop = (y: number, options?: { immediate?: boolean }) => void

export function Journal() {
  const { t } = useTranslation()
  const locale = useLocale()
  useDocumentHead(getPageContent('journal', locale)?.frontmatter.seo)
  const { scrollTo } = useScrollbar()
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
        {'> ls -la ./journal --sort=date'}
        <br />
        {t('journal.total', { count: articles.length })}
      </p>

      <div className="mb-20">
        <JournalList articles={articles} />
      </div>
    </div>
  )
}
