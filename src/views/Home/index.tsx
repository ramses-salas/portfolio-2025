import { Link, useLocation } from 'react-router-dom'
import { Web } from './Web'
import { Installations } from './Installations'
import { Landing } from './Landing'
import { Services } from './Services'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Playground } from './Playground'
import { LatestArticles } from './LatestArticles'
import { LatestEvents } from './LatestEvents'
import { handleScrambleHover } from '../../utils/scrambleText'
import { getPageContent } from '../../content/loader'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'

export function Home() {
  const location = useLocation()
  const { scrollTo } = useScrollbar()
  const locale = useLocale()
  const { t } = useTranslation()
  useDocumentHead(getPageContent('home', locale)?.frontmatter.seo)

  useEffect(() => {
    if (location.hash) scrollTo(location.hash)
    else scrollTo(0)
  }, [location, scrollTo])

  return (
    <div className="flex w-full flex-col gap-40 landscape:gap-60">
      <Landing />
      <Services />

      <Installations />
      <Web />
      <div className="font-pp-neue-montreal -mt-28 flex w-full justify-center lg:-mt-40">
        <div className="flex w-[930px] justify-end">
          <Link
            to="/archive/"
            data-cursor-text="ARCHIVE"
            onMouseEnter={handleScrambleHover}
            className="text-l tracking-[0.2em] text-gray-500 uppercase transition-colors duration-300 hover:text-white"
          >
            <span data-scramble={t('home.allProjects')}>
              {t('home.allProjects')}
            </span>
          </Link>
        </div>
      </div>
      <LatestEvents />
      <div className="font-pp-neue-montreal -mt-28 flex w-full justify-center lg:-mt-40">
        <div className="flex w-[930px] justify-end">
          <Link
            to="/events/"
            data-cursor-text="EVENTS"
            onMouseEnter={handleScrambleHover}
            className="text-l tracking-[0.2em] text-gray-500 uppercase transition-colors duration-300 hover:text-white"
          >
            <span data-scramble={t('home.allEvents')}>
              {t('home.allEvents')}
            </span>
          </Link>
        </div>
      </div>
      <LatestArticles />
      <div className="font-pp-neue-montreal -mt-28 flex w-full justify-center lg:-mt-40">
        <div className="flex w-[930px] justify-end">
          <Link
            to="/journal/"
            data-cursor-text="JOURNAL"
            onMouseEnter={handleScrambleHover}
            className="text-l tracking-[0.2em] text-gray-500 uppercase transition-colors duration-300 hover:text-white"
          >
            <span data-scramble={t('home.allArticles')}>
              {t('home.allArticles')}
            </span>
          </Link>
        </div>
      </div>
    </div>
  )
}
