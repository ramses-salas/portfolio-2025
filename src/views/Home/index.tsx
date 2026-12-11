import { useLocation } from 'react-router-dom'
import { Web } from './Web'
import { Installations } from './Installations'
import { Landing } from './Landing'
import { Services } from './Services'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowLink } from '../../components/ArrowLink'
import { Playground } from './Playground'
import { LatestArticles } from './LatestArticles'
import { LatestEvents } from './LatestEvents'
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
      <div className="font-pp-neue-montreal -mt-32 flex w-full justify-center landscape:-mt-48">
        <div className="flex w-[930px] justify-end">
          <ArrowLink
            to="/archive/"
            label={t('home.allProjects')}
            cursorText="ARCHIVE"
          />
        </div>
      </div>
      <LatestEvents />
      <div className="font-pp-neue-montreal -mt-32 flex w-full justify-center landscape:-mt-48">
        <div className="flex w-[930px] justify-end">
          <ArrowLink
            to="/events/"
            label={t('home.allEvents')}
            cursorText="EVENTS"
          />
        </div>
      </div>
      <LatestArticles />
      <div className="font-pp-neue-montreal -mt-32 flex w-full justify-center landscape:-mt-48">
        <div className="flex w-[930px] justify-end">
          <ArrowLink
            to="/journal/"
            label={t('home.allArticles')}
            cursorText="JOURNAL"
          />
        </div>
      </div>
    </div>
  )
}
