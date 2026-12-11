import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useTranslation } from 'react-i18next'
import { getProjectsByCategory } from '../../config/projects'
import { InstallationLinkThumbnail } from './InstallationLinkThumbnail'

// This collage is a fixed-coordinate grid (see the grid-cols/grid-rows below
// and each project's thumbnail.className) with exactly 5 hand-placed slots
// today. Only `featured` installations render here. Adding a new installation
// either means designing it a slot + marking it `featured: true`, or leaving
// it `featured: false` so it only shows up on the /archive page.
const featuredInstallations = getProjectsByCategory('installation').filter(
  (project) => project.featured
)

export function Installations() {
  const { t } = useTranslation()

  useGSAP(() => {
    gsap.from('.header1', {
      y: '-20%',
      autoAlpha: 0,
      stagger: 0.5,
      scrollTrigger: {
        trigger: '#header1',
      },
    })

    gsap.from('.header2', {
      y: '-20%',
      autoAlpha: 0,
      stagger: 0.25,
      scrollTrigger: {
        trigger: '#header2',
      },
    })
  })

  return (
    <>
      <div className="relative flex w-full items-center justify-center">
        <a id="installations" className="absolute -top-30 left-0"></a>
        <div className="z-10 grid w-[930px] transform grid-cols-[40%_20%_40%] grid-rows-[10%_20%_5%_30%_25%_10%] gap-2">
          <div className="justify relative col-span-2 flex justify-items-start">
            <div id="header1" className="relative flex-1">
              <div className="header1 font-syne text-stroke-gray-100 text-stroke-1 absolute bottom-[40%] left-[50%] -translate-x-1/2 text-[8vw] text-transparent xl:text-8xl">
                {t('installations.prefix')}
              </div>
              <div className="header1 font-syne text-stroke-gray-100 text-stroke-1 absolute bottom-[15%] left-[50%] -translate-x-1/2 text-[8vw] text-transparent lg:text-8xl">
                {t('installations.prefix')}
              </div>
              <div className="header1 font-syne absolute -bottom-[10%] left-[50%] -translate-x-1/2 text-[8vw] lg:text-8xl">
                {t('installations.prefix')}
              </div>
            </div>
            <div className="relative flex-1">
              <img className="h-full w-full" src="/codebar.png" />
              {/* <CodeBar /> */}
            </div>
          </div>
          {featuredInstallations.map((installation) => (
            <InstallationLinkThumbnail
              key={installation.slug}
              installation={installation}
            />
          ))}
          <div className="border-texture -z-1 col-start-1 col-end-4 row-start-4 row-end-5 border-r border-b border-l"></div>
          <div
            id="header2"
            className="relative col-start-1 col-end-4 row-start-6 row-end-6"
          >
            <div className="header2 font-syne absolute top-[20%] left-[50%] z-3 -translate-x-1/2 -translate-y-1/2 text-[8vw] lg:text-8xl">
              {t('installations.title')}
            </div>
            <div className="header2 font-syne text-stroke-gray-100 text-stroke-1 absolute top-[45%] left-[50%] z-2 -translate-x-1/2 -translate-y-1/2 text-[8vw] text-transparent lg:text-8xl">
              {t('installations.title')}
            </div>
            <div className="header2 font-syne text-stroke-gray-300 text-stroke-1 absolute top-[70%] left-[50%] z-1 -translate-x-1/2 -translate-y-1/2 text-[8vw] text-transparent lg:text-8xl">
              {t('installations.title')}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
