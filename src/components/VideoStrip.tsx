import { useEffect, useRef } from 'react'
import type { PointerEvent, RefObject } from 'react'
import gsap from 'gsap'
import type { VideoStripFrontmatter } from '../content/loader'
import { formatDuration } from '../utils/date'

// Sheet layout, as written by scripts/make-strip.js.
const COLUMNS = 8
const FRAMES = COLUMNS * COLUMNS
const FRAME_W = 480
const FRAME_H = 270

const GAP = 2
const SLICE = 14
// Phones lay the page out at 980px and shrink it, so sizes there are larger.
const SLICE_SMALL = 24
const WIDE_SCREEN = 1280
/** Finger travel, in pixels, past which a touch counts as scrubbing, not a tap. */
const DRAG_THRESHOLD = 20

const clamp = (value: number) => Math.min(1, Math.max(0, value))

const loadSheet = (src: string) => {
  const image = new window.Image()
  image.src = src
  return image
}

const isLoaded = (image: HTMLImageElement | null): image is HTMLImageElement =>
  !!image?.complete && image.naturalWidth > 0

interface VideoStripProps extends VideoStripFrontmatter {
  /** Folder in `public/journal/` with the sheets. */
  slug: string
  /** Receives the time under the cursor. */
  timeRef: RefObject<HTMLSpanElement | null>
}

/**
 * A video unrolled into vertical slices, one per moment, left to right. The
 * moment under the cursor opens into its full frame, in color.
 */
export function VideoStrip({
  slug,
  duration,
  from = 0,
  to = 1,
  clips,
  timeRef,
}: VideoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Where the strip is heading; the ticker eases what is drawn towards it.
  const target = useRef({ open: 0, head: 0.5 })
  const wake = useRef<() => void>(() => {})
  const touch = useRef({ x: 0, dragged: false })

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const current = { open: 0, head: 0.5 }
    let mono: HTMLImageElement | null = null
    let color: HTMLImageElement | null = null
    let running = false

    /** Where across the picture to cut the slice for a moment, from 0 to 1. */
    const centerAt = (progress: number) => {
      let start = 0
      for (const clip of clips ?? [{ duration, from, to }]) {
        const length = clip.duration / duration
        if (progress < start + length) {
          const { from: left = 0, to: right = 1 } = clip
          return left + ((right - left) * (progress - start)) / length
        }
        start += length
      }
      return to
    }

    const draw = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio, 2)
      if (
        canvas.width !== Math.round(width * dpr) ||
        canvas.height !== Math.round(height * dpr)
      ) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const { open, head } = current
      const scale = height / FRAME_H
      // The open frame sits under the cursor and the other slices share what
      // is left, so the strip never changes length.
      const frameW = Math.min(FRAME_W * scale, width * 0.8) * open
      const rest = width - frameW
      const slice = window.innerWidth < WIDE_SCREEN ? SLICE_SMALL : SLICE
      const count = Math.min(FRAMES, Math.floor(width / slice))

      const drawSlice = (index: number, x: number, w: number) => {
        if (w <= 0 || !isLoaded(mono)) return
        const progress = (index + 0.5) / count
        const frame = Math.floor(progress * FRAMES)
        const sourceW = w / scale
        // Slices also travel across the picture, from its left to its right,
        // so together they still read as an image.
        const center = centerAt(progress) * FRAME_W
        const sourceX = gsap.utils.clamp(
          0,
          FRAME_W - sourceW,
          center - sourceW / 2
        )
        ctx.drawImage(
          mono,
          (frame % COLUMNS) * FRAME_W + sourceX,
          Math.floor(frame / COLUMNS) * FRAME_H,
          sourceW,
          FRAME_H,
          x,
          0,
          w,
          height
        )
      }

      for (let i = 0; i < count; i++) {
        const start = (i / count) * rest
        const end = ((i + 1) / count) * rest
        const split = head * rest
        // The frame opens inside one slice, which is cut in two around it.
        if (end <= split) drawSlice(i, start, end - start - GAP)
        else if (start >= split) drawSlice(i, start + frameW, end - start - GAP)
        else {
          drawSlice(i, start, split - start - (open > 0 ? GAP : 0))
          drawSlice(i, split + frameW, end - split - GAP)
        }
      }

      const sheet = isLoaded(color) ? color : mono
      if (frameW < 1 || !isLoaded(sheet)) return
      const position = head * (FRAMES - 1)
      const visible = frameW / scale
      const drawFrame = (frame: number) =>
        ctx.drawImage(
          sheet,
          (frame % COLUMNS) * FRAME_W + (FRAME_W - visible) / 2,
          Math.floor(frame / COLUMNS) * FRAME_H,
          visible,
          FRAME_H,
          head * rest,
          0,
          frameW - GAP,
          height
        )
      // Blend neighboring frames so scrubbing looks continuous.
      const frame = Math.floor(position)
      drawFrame(frame)
      // Only around the halfway point, or a resting frame would show a ghost.
      ctx.globalAlpha = clamp((position - frame - 0.35) / 0.3)
      if (frame < FRAMES - 1) drawFrame(frame + 1)
      ctx.globalAlpha = 1
    }

    const tick = () => {
      const { open, head } = target.current
      // Sheets load after the canvas, so a strip can be hovered without one.
      if (open && !color) {
        color = loadSheet(`/journal/${slug}/color.webp`)
        color.onload = () => wake.current()
      }
      const ease = reduceMotion.matches
        ? 1
        : 1 - Math.pow(0.86, gsap.ticker.deltaRatio(60))
      // Nothing to slide from while closed: open right at the cursor.
      if (current.open < 0.02 && open) current.head = head
      current.open += (open - current.open) * ease
      current.head += (head - current.head) * ease
      const settled =
        Math.abs(open - current.open) < 0.002 &&
        Math.abs(head - current.head) < 0.0005
      if (settled) Object.assign(current, target.current)
      draw()
      if (timeRef.current) {
        timeRef.current.textContent = open
          ? `${formatDuration(current.head * duration)} / `
          : ''
      }
      if (settled) {
        gsap.ticker.remove(tick)
        running = false
      }
    }

    wake.current = () => {
      if (running) return
      running = true
      gsap.ticker.add(tick)
    }

    const visibility = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        visibility.disconnect()
        mono = loadSheet(`/journal/${slug}/mono.webp`)
        mono.onload = draw
      },
      { rootMargin: '400px' }
    )
    visibility.observe(canvas)
    const resize = new ResizeObserver(draw)
    resize.observe(canvas)

    return () => {
      visibility.disconnect()
      resize.disconnect()
      gsap.ticker.remove(tick)
      wake.current = () => {}
    }
  }, [slug, duration, from, to, clips, timeRef])

  const openAt = (head: number) => {
    target.current = { open: 1, head: clamp(head) }
    wake.current()
  }

  const close = () => {
    target.current.open = 0
    wake.current()
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') {
      if (Math.abs(e.clientX - touch.current.x) > DRAG_THRESHOLD)
        touch.current.dragged = true
      if (!touch.current.dragged) return
    }
    const { left, width } = e.currentTarget.getBoundingClientRect()
    openAt((e.clientX - left) / width)
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      // Screen drops the black of the video, so the page shows through it.
      className="block h-[220px] w-full touch-pan-y mix-blend-screen xl:h-[140px]"
      onPointerDown={(e) => {
        touch.current = { x: e.clientX, dragged: false }
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={close}
      onPointerCancel={close}
      // A scrub on a touch screen must not also follow the link.
      onClick={(e) => {
        if (touch.current.dragged) e.preventDefault()
      }}
    />
  )
}
