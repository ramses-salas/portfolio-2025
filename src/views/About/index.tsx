import { AsciiImage } from '../../components/AsciiImage'
import { Link } from 'react-router-dom'
import { Bio } from './Bio'
import { Experience } from './Experience'
import { Training } from './Training'
import { Residencies } from './Residencies'
import { Research } from './Research'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import { useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { getPageContent } from '../../content/loader'
import { MdxSection } from '../../content/MdxSection'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'

export function About() {
  const { scrollTo } = useScrollbar()
  const locale = useLocale()
  const { t } = useTranslation()
  const about = getPageContent('about', locale)
  useDocumentHead(about?.frontmatter.seo)

  useLayoutEffect(() => {
    ;(scrollTo as any)(0, { immediate: true })
  }, [scrollTo])

  return (
    <div className="flex min-h-screen w-full flex-col gap-20 lg:gap-30">
      {about && <h1 className="sr-only">{about.frontmatter.seo.title}</h1>}
      <div className="absolute top-0 right-0 max-h-full max-w-full flex-1">
        <AsciiImage
          src="/about-background.webp"
          alt={t('about.portraitAlt')}
          cellSize={10}
          exposure={2}
          spacing={0}
          sampleColor
        />
      </div>
      <div className="text-l relative z-10 mt-150 flex w-full flex-col-reverse gap-10 lg:mt-0 lg:flex-row">
        <div className="flex flex-1 flex-col gap-10 text-xl lg:text-base">
          <div className="flex flex-col gap-4 lg:mt-40 lg:gap-3">
            <div className="font-syne max-w-2xl text-2xl lg:text-3xl">
              {about && <MdxSection Content={about.Content} section="lead" />}
            </div>
            <div className="max-w-xl">
              {about && <MdxSection Content={about.Content} section="intro" />}
            </div>
          </div>
        </div>
      </div>
      <Bio />
      <div className="border-texture flex w-full flex-col divide-y divide-white/10 px-4 lg:px-6">
        <Training />
        <Experience />
        <Residencies />
        <Research />
      </div>
      <div className="mt-4 mb-16 flex items-end justify-end text-right">
        <Link to="/events/">
          <div className="font-syne text-stroke-gray-100 text-stroke-1 mb-1 text-5xl text-transparent">
            {t('about.eventsHeading')}
          </div>
          <div className="text-l opacity-50">{t('about.eventsLink')}</div>
        </Link>
      </div>
    </div>
  )
}
