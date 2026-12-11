import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Image } from '../../components/Image'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { getProjectBySlug, type Project } from '../../config/projects'

interface WebSlot {
  slug: string
  className: string
  /** Horizontal focus (0 left, 1 right) when the frame crops the image. */
  cropX: number
}

// A pinwheel of hand-placed slots, in visual (and focus) order. It keeps its
// proportions at every width. A new web project needs a slot here to show up.
const slots: WebSlot[] = [
  { slug: 'zama', className: 'col-[1/2] row-[1/3]', cropX: 0.48 },
  {
    slug: 'radical-tenderness',
    className: 'col-[2/4] row-[1/2]',
    cropX: 0.5,
  },
  {
    slug: 'school-of-balance',
    className: 'col-[3/4] row-[2/4]',
    cropX: 0.45,
  },
  { slug: 'irmajoanne', className: 'col-[1/3] row-[3/4]', cropX: 0.5 },
]

const items = slots
  .map((slot) => ({ ...slot, project: getProjectBySlug(slot.slug) }))
  .filter((item): item is WebSlot & { project: Project } => !!item.project)

export function Web() {
  const { t } = useTranslation()

  useGSAP(() => {
    gsap.from('.web-work', {
      y: '-20%',
      autoAlpha: 0,
      stagger: 0.15,
      scrollTrigger: '.web-header',
    })
    gsap.from('.web-work-shadow', {
      y: '-20%',
      autoAlpha: 0,
      stagger: 0.15,
      delay: 0.5,
      scrollTrigger: '.web-header',
    })
    items.forEach(({ project }) => {
      gsap.to(`#${project.slug}`, {
        duration: 2,
        scrambleText: {
          text: `/${project.slug}`,
          // oldClass: 'font-ark-es text-transparent text-stroke-gray-100 text-stroke-1',
          speed: 2,
          chars: '01',
        },
        scrollTrigger: `#${project.slug}`,
      })
    })
  })

  return (
    <div className="relative flex w-full items-center justify-center">
      <a id="web" className="absolute -top-30 left-0"></a>
      <div className="w-[930px]">
        <div className="web-header relative z-10 h-[16vw] lg:h-50">
          <div className="absolute top-[40%] right-0">
            <div className="web-work-shadow font-syne text-stroke-gray-300 text-stroke-1 text-right text-[8vw]/[8.2vw] text-transparent lg:text-8xl">
              {t('web.back')}
            </div>
          </div>
          <div className="absolute top-[0%] right-0">
            <div className="web-work font-syne text-right text-[8vw]/[8.2vw] lg:text-8xl">
              {t('web.front')}
            </div>
          </div>
        </div>
        <div className="mx-auto grid aspect-[930/825] grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,5fr)] grid-rows-[minmax(0,13fr)_minmax(0,7fr)_minmax(0,13fr)] gap-2">
          {items.map(({ project, className, cropX }) => (
            <Link
              key={project.slug}
              to={`/project/${project.slug}/?filter=${project.featured ? 'featured' : 'all'}`}
              className={`border-texture relative ${className}`}
              data-cursor-text="EXPLORE"
            >
              <Image
                alt={project.title}
                {...project.thumbnail}
                className="h-full w-full"
                cropX={cropX}
              />
              <span
                id={project.slug}
                className={`lg:text-l text-l font-pp-neue-montreal absolute text-sm text-white lowercase ${project.thumbnail.labelClass}`}
              >{`/${project.slug}`}</span>
            </Link>
          ))}
          <svg
            aria-hidden
            viewBox="-4.2 -4.2 8.4 8.4"
            fill="none"
            stroke="currentColor"
            strokeWidth={0.15}
            className="col-[2/3] row-[2/3] h-3/4 place-self-center opacity-20"
          >
            <path d="M0-2 2 0 0 2-2 0ZM0-2V-4M0 2V4M-2 0H-4M2 0H4M-1-1-4-4M1-1 4-4M-1 1-4 4M1 1 4 4" />
          </svg>
        </div>
      </div>
    </div>
  )
}
