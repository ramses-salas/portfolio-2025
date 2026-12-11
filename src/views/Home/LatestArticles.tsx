import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { JournalList } from '../../components/JournalList'
import { getArticles } from '../../content/loader'
import { useLocale } from '../../i18n/useLocale'

const ARTICLE_COUNT = 3

export function LatestArticles() {
  const { t } = useTranslation()
  const locale = useLocale()
  const headingRef = useRef<HTMLHeadingElement>(null)

  useGSAP(
    () => {
      // Same entrance as the events heading above it.
      gsap.from('.latest-articles-heading', {
        y: '-20%',
        autoAlpha: 0,
        stagger: 0.25,
        scrollTrigger: { trigger: headingRef.current },
      })
    },
    { scope: headingRef }
  )

  return (
    // Same width as the other home sections.
    <div className="mx-auto flex w-full max-w-[930px] flex-col gap-10">
      {/* Same two-layer heading as the journal page. */}
      <h2
        ref={headingRef}
        className="font-syne relative h-[12vw] w-full text-[6vw]/[6.2vw] lg:h-36 lg:text-6xl"
      >
        <span className="latest-articles-heading absolute top-0 left-0 z-10">
          {t('journal.front')}
        </span>{' '}
        <span className="latest-articles-heading text-stroke-gray-300 text-stroke-1 absolute top-[40%] left-0 text-transparent">
          {t('journal.back')}
        </span>
      </h2>
      <JournalList articles={getArticles(locale).slice(0, ARTICLE_COUNT)} />
    </div>
  )
}
