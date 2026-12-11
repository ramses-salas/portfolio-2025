import { useLayoutEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { getFilteredProjects, getProjectInfo } from '../../config/projects'
import { handleScrambleHover } from '../../utils/scrambleText'
import { useHoverPreview } from '../../hooks/useHoverPreview'
import { formatFlexibleDateYear } from '../../utils/date'
import { getPageContent } from '../../content/loader'
import { useLocale } from '../../i18n/useLocale'
import { useDocumentHead } from '../../i18n/useDocumentHead'
import { useScrollbar } from '@14islands/r3f-scroll-rig'

export function Archive() {
  const { t } = useTranslation()
  const locale = useLocale()
  useDocumentHead(getPageContent('archive', locale)?.frontmatter.seo)
  const { preview, showPreview, hidePreview, trackPreview } = useHoverPreview()
  const projects = getFilteredProjects('all')
  const { scrollTo } = useScrollbar()

  useLayoutEffect(() => {
    ;(scrollTo as any)(0, { immediate: true })
  }, [scrollTo])

  useGSAP(() => {
    gsap.from('.archive-heading', {
      y: '-20%',
      autoAlpha: 0,
      scrollTrigger: { trigger: '.archive-header' },
    })

    gsap.from('.archive-row', {
      autoAlpha: 0,
      y: 10,
      stagger: 0.03,
      scrollTrigger: { trigger: '.archive-list' },
    })
  })

  return (
    <div
      className="flex min-h-screen w-full flex-col gap-10"
      onMouseMove={trackPreview}
    >
      {/* Same type as the journal heading, on a single layer. */}
      <h1 className="archive-header font-syne mt-30 w-full text-[6vw]/[6.2vw] lg:mt-40 lg:text-6xl">
        <span className="archive-heading block">{t('archive.heading')}</span>
      </h1>
      <div className="flex flex-col gap-4">
        <p className="font-pp-neue-montreal text-xs text-gray-600">
          {'> ls -la ./work --sort=date'}
          <br />
          {t('archive.total', { n: projects.length })}
        </p>
      </div>

      <div className="archive-list mb-20 flex flex-col">
        {projects.map((project, i) => {
          const num = String(i + 1).padStart(2, '0')

          return (
            <Link
              key={project.slug}
              to={`/project/${project.slug}/?filter=all`}
              data-cursor-text="EXPLORE"
              onMouseEnter={(e) => {
                handleScrambleHover(e)
                showPreview(project.thumbnail.src)
              }}
              onMouseLeave={hidePreview}
              className="archive-row group flex items-center gap-4 border-t border-white/10 py-3 transition-[padding] duration-300 hover:pl-2"
            >
              <span className="font-pp-neue-montreal w-20 text-xs tracking-wide text-gray-600 uppercase transition-colors duration-300 group-hover:text-gray-300">
                {project.date ? formatFlexibleDateYear(project.date) : '—'}
              </span>
              <span className="font-pp-neue-montreal flex-1 text-base font-light text-white lowercase">
                <span data-scramble={project.slug}>{project.slug}</span>
              </span>
              <span className="font-pp-neue-montreal w-20 text-xs tracking-wide text-gray-600 uppercase transition-colors duration-300 group-hover:text-gray-300 lg:w-auto">
                {getProjectInfo(project).find(
                  (info) => info.header.toLowerCase() === 'type'
                )?.list || null}
              </span>
            </Link>
          )
        })}
      </div>

      {preview}
    </div>
  )
}
