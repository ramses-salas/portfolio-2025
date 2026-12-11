import { useRef } from 'react'
import type { MouseEvent } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useIsMobile } from './useIsMobile'

/**
 * A thumbnail that follows the cursor while a list row is hovered. Render
 * `preview` once in the page, put `trackPreview` on the list's (or page's) `onMouseMove`
 * and call `showPreview` / `hidePreview` from the rows.
 */
export function useHoverPreview() {
  const isMobile = useIsMobile()
  const previewRef = useRef<HTMLDivElement>(null)
  const previewImgRef = useRef<HTMLImageElement>(null)
  const { contextSafe } = useGSAP(() => {
    if (!previewRef.current) return
    gsap.set(previewRef.current, { xPercent: -50, yPercent: -50 })
  })

  const showPreview = contextSafe((src: string) => {
    if (isMobile || !previewRef.current || !previewImgRef.current) return
    previewImgRef.current.src = src
    gsap.to(previewRef.current, {
      autoAlpha: 1,
      scale: 1,
      duration: 0.35,
      ease: 'power3.out',
    })
  })

  const hidePreview = contextSafe(() => {
    if (isMobile || !previewRef.current) return
    gsap.to(previewRef.current, {
      autoAlpha: 0,
      scale: 0.92,
      duration: 0.25,
      ease: 'power3.out',
    })
  })

  const trackPreview = contextSafe((e: MouseEvent) => {
    if (isMobile || !previewRef.current) return
    // While hidden, jump straight to the cursor so it never flies in from afar.
    const isHidden =
      Number(gsap.getProperty(previewRef.current, 'opacity')) === 0
    gsap.to(previewRef.current, {
      x: e.clientX,
      y: e.clientY,
      duration: isHidden ? 0 : 0.5,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  })

  const preview = isMobile ? null : (
    <div
      ref={previewRef}
      className="pointer-events-none fixed top-0 left-0 z-[9998] aspect-video w-64 overflow-hidden opacity-0"
    >
      {/* `src` is set by showPreview(). */}
      <img ref={previewImgRef} alt="" className="h-full w-full object-cover" />
    </div>
  )

  return { preview, showPreview, hidePreview, trackPreview }
}
