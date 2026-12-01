import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import {
  formatEventAddress,
  formatEventDate,
  getEventDates,
  type Event,
} from '../config/events'
import { intlLocale } from '../i18n/locales'
import { useLocale } from '../i18n/useLocale'

interface EventsSectionProps {
  /** Unique id used for anchors and GSAP targets to avoid collisions between sections. */
  id: string
  events: Event[]
  heading: {
    /** Optional solid top layer, e.g. "EVENTS". Omit to render only the stroked layer. */
    front?: string
    /** The stroked background word, e.g. "UPCOMING" / "PAST". */
    back: string
  }
  headingAlign?: 'left' | 'right'
}

export function EventsSection({
  id,
  events,
  heading,
  headingAlign = 'left',
}: EventsSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const locale = useLocale()

  useGSAP(
    () => {
      gsap.from('.events-heading', {
        y: '-20%',
        autoAlpha: 0,
        stagger: 0.25,
        scrollTrigger: {
          trigger: `#${id}-header`,
        },
      })

      gsap.from('.event-row', {
        y: '20%',
        autoAlpha: 0,
        stagger: 0.15,
        scrollTrigger: {
          trigger: `#${id}-list`,
        },
      })
    },
    { scope: containerRef }
  )

  const alignClass =
    headingAlign === 'right' ? 'right-0 text-right' : 'left-0 text-left'

  // The four-column table starts at `xl`, not `lg`: below 1280px the site's
  // root font is 30px (App.css), and long titles don't fit the columns.
  const rowClassName =
    'group relative flex flex-col gap-2 py-6 transition-colors duration-500 ease-out hover:text-white lg:text-[#909090] xl:col-span-full xl:grid xl:grid-cols-subgrid xl:items-center xl:gap-6 xl:py-8'

  return (
    <div
      ref={containerRef}
      className="relative flex w-full flex-col items-center"
    >
      <a id={id} className="absolute -top-30 left-0"></a>

      <div
        id={`${id}-header`}
        className={`relative mb-10 w-full ${
          heading.front ? 'h-[12vw] lg:h-36' : 'h-[8vw] lg:h-20'
        }`}
      >
        <div
          className={`absolute ${heading.front ? 'top-[40%]' : 'top-0'} ${alignClass}`}
        >
          <div className="events-heading font-syne text-stroke-gray-300 text-stroke-1 text-[6vw]/[6.2vw] text-transparent lg:text-6xl">
            {heading.back}
          </div>
        </div>
        {heading.front && (
          <div className={`absolute top-0 ${alignClass}`}>
            <div className="events-heading font-syne text-[6vw]/[6.2vw] lg:text-6xl">
              {heading.front}
            </div>
          </div>
        )}
      </div>

      <ul
        id={`${id}-list`}
        className="flex w-full flex-col xl:grid xl:grid-cols-[minmax(0,0.5fr)_minmax(0,2fr)_minmax(0,1fr)_auto]"
      >
        {events.map((event) => {
          const rowContent = (
            <>
              <span
                aria-hidden
                className="pointer-events-none absolute -top-[2px] left-0 h-[2px] w-0 bg-white opacity-70 transition-[width] duration-700 ease-out group-hover:w-full"
              />

              <div className="flex flex-col transition-transform duration-500 ease-out group-hover:translate-x-1">
                {/* Stacked dates. A continuous run (`range`) shows only its
                    start and end, the start marked with a trailing dash. */}
                {getEventDates(event.date)
                  .filter(
                    (_, index, dates) =>
                      !event.range || index === 0 || index === dates.length - 1
                  )
                  .map((d, index, shown) => (
                    <time
                      key={d}
                      dateTime={d}
                      className="font-pp-neue-montreal text-sm uppercase lg:text-base"
                    >
                      {formatEventDate(d, intlLocale(locale))}
                      {event.range && index < shown.length - 1 && ' –'}
                    </time>
                  ))}
                {event.time && (
                  <span className="font-pp-neue-montreal text-xs uppercase opacity-70 lg:text-sm">
                    {event.time}
                  </span>
                )}
              </div>

              <h3 className="font-syne text-lg leading-tight break-words lg:text-2xl">
                <span className="inline-block transition-transform duration-500 ease-out group-hover:translate-x-2">
                  {event.title}
                </span>
              </h3>

              <div className="flex flex-col transition-transform duration-500 ease-out group-hover:translate-x-1">
                <span className="font-pp-neue-montreal text-sm uppercase lg:text-base">
                  {event.venue ?? ''}
                </span>
                {/* Same style as the time under the date. */}
                {event.streetAddress && (
                  <span className="font-pp-neue-montreal text-xs uppercase opacity-70 lg:text-sm">
                    {formatEventAddress(event)}
                  </span>
                )}
              </div>

              <span
                aria-hidden
                className="font-syne hidden text-lg leading-tight lg:text-2xl xl:inline-flex xl:items-center xl:justify-end"
              >
                {event.link && (
                  <span className="inline-block -translate-x-3 opacity-0 transition-all duration-500 ease-out group-hover:translate-x-0 group-hover:opacity-100">
                    ↗
                  </span>
                )}
              </span>
            </>
          )

          return (
            <li
              key={event.slug}
              className="border-texture-top event-row xl:col-span-full xl:grid xl:grid-cols-subgrid"
            >
              {event.link ? (
                <a
                  href={event.link}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor-text="OPEN"
                  className={rowClassName}
                >
                  {rowContent}
                </a>
              ) : (
                <div className={rowClassName}>{rowContent}</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
