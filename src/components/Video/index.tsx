import {
  ScrollScene,
  UseCanvas,
  useScrollRig,
  styles,
} from '@14islands/r3f-scroll-rig'
import { Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LoadingIndicator } from '../LoadingIndicatior'
import { WebGLVideo } from './WebGLVideo'
import { VideoDialog, type VideoDialogRef } from './VideoDialog'
import type { MediaAsset } from '../../config/projects'

// How far outside the screen a video starts loading, as a share of its height.
const LOAD_MARGIN = '10%'

interface VideoProps extends MediaAsset {
  className?: string
}

export function Video({
  src,
  thresholdWhite,
  thresholdGray,
  mediaClass,
  disableDialog = false,
  videoURL,
  className,
  children,
}: VideoProps) {
  const { t } = useTranslation()
  const el = useRef<HTMLDivElement>(null!)
  const videoRef = useRef<HTMLVideoElement>(null)
  const dialogRef = useRef<VideoDialogRef>(null)
  const { hasSmoothScrollbar } = useScrollRig()
  // The file only loads once the video is about to be scrolled to.
  const [isNear, setIsNear] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setIsNear(true)
        observer.disconnect()
      },
      { rootMargin: `${LOAD_MARGIN} 0px` }
    )
    observer.observe(el.current)
    return () => observer.disconnect()
  }, [])

  const showVideo = !disableDialog && videoURL

  const handleClick = () => {
    if (showVideo) {
      dialogRef.current?.open()
    }
  }

  return (
    <div className={`relative ${className}`}>
      <div
        ref={el}
        className={`Placeholder ScrollScene aspect-video ${showVideo ? 'cursor-hover cursor-pointer' : ''}`}
        onClick={handleClick}
        data-cursor-text="WATCH"
      >
        <video
          ref={videoRef}
          className={`${styles.hiddenWhenSmooth} ${mediaClass}`}
          src={isNear ? src : undefined}
          loop
          muted
          autoPlay
          playsInline
          style={{
            width: '100vw',
            top: 0,
            left: 0,
          }}
        />
        <div className="0 absolute bottom-0 left-0 w-full px-5 py-5">
          {children}
        </div>
      </div>
      {hasSmoothScrollbar && (
        <UseCanvas>
          <ScrollScene track={el} debug={false}>
            {(props) => (
              <Suspense fallback={<LoadingIndicator {...props} />}>
                <WebGLVideo
                  videoRef={videoRef}
                  src={src}
                  thresholdWhite={thresholdWhite}
                  thresholdGray={thresholdGray}
                  {...props}
                />
              </Suspense>
            )}
          </ScrollScene>
        </UseCanvas>
      )}
      {showVideo && (
        <>
          <VideoDialog ref={dialogRef} src={videoURL} />
          <button
            type="button"
            onClick={handleClick}
            className="border-texture font-pp-neue-montreal absolute bottom-2 left-2 z-10 flex cursor-pointer items-center gap-2 bg-transparent px-3 py-1 text-sm transition-opacity duration-300 [font-variant-ligatures:none] hover:opacity-60 lg:bottom-5 lg:left-5"
          >
            <svg
              aria-hidden
              viewBox="0 0 10 12"
              className="h-[0.75em] fill-current"
            >
              <path d="M0 0 10 6 0 12Z" />
            </svg>
            {t('project.watch')}
          </button>
        </>
      )}
    </div>
  )
}
