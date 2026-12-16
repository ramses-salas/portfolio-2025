import { useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useScrollbar } from '@14islands/r3f-scroll-rig'
import { handleScrambleHover } from '../../utils/scrambleText'

/** Space left above a section when jumping to it, clear of the fixed header. */
const SCROLL_OFFSET = 140

interface Section {
  id: string
  label: string
}

/**
 * Section list fixed in the right gutter, from xl up (narrower screens have no
 * room beside the text). It reads the rendered `<h2>`s, so any article gets
 * one. Mount it with a `key` per article so the list is rebuilt.
 */
export function ArticleNav() {
  const { t } = useTranslation()
  const { scrollTo } = useScrollbar()
  const navRef = useRef<HTMLElement>(null)
  const [sections, setSections] = useState<Section[]>([])
  const [active, setActive] = useState(-1)

  useLayoutEffect(() => {
    const headings = document.querySelectorAll('.article-body h2[id]')
    setSections(
      [...headings].map(({ id, textContent }) => ({
        id,
        label: textContent ?? '',
      }))
    )
  }, [])

  useGSAP(
    () => {
      if (sections.length === 0) return

      // Highlight the section being read.
      sections.forEach(({ id }, index) => {
        ScrollTrigger.create({
          trigger: document.getElementById(id),
          start: 'top 40%',
          onEnter: () => setActive(index),
          onLeaveBack: () => setActive(index - 1),
        })
      })

      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.article-nav-item', {
          autoAlpha: 0,
          x: 10,
          stagger: 0.1,
          delay: 0.5,
        })
      })
    },
    { dependencies: [sections], scope: navRef, revertOnUpdate: true }
  )

  const handleClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    // Leave "open in new tab" and similar to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const heading = document.getElementById(id)
    if (!heading) return
    e.preventDefault()
    const top = heading.getBoundingClientRect().top + window.scrollY
    ;(scrollTo as (y: number) => void)(top - SCROLL_OFFSET)
  }

  if (sections.length < 2) return null

  return (
    <nav
      ref={navRef}
      aria-label={t('journal.sections')}
      // Stops short of the menu button in the bottom-right corner.
      data-lenis-prevent
      className="font-pp-neue-montreal fixed top-40 right-5 z-10 hidden max-h-[calc(100vh-18rem)] w-[calc(100vw/6-3rem)] overflow-x-hidden overflow-y-auto border-l border-white/10 pl-4 text-xs tracking-wide uppercase [scrollbar-width:none] xl:block"
    >
      <ol className="flex flex-col gap-3">
        {sections.map(({ id, label }, index) => (
          <li key={id} className="article-nav-item">
            <a
              href={`#${id}`}
              aria-current={index === active ? 'location' : undefined}
              data-cursor-text="JUMP"
              onClick={(e) => handleClick(e, id)}
              onMouseEnter={handleScrambleHover}
              className={`flex gap-3 transition-colors duration-300 hover:text-white ${
                index === active ? 'text-white' : 'text-gray-500'
              }`}
            >
              {/* Same 01, 02... as the headings. Hidden from screen readers,
                  which already announce the position in the <ol>. */}
              <span aria-hidden className="shrink-0 text-gray-600 tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span data-scramble={label}>{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
