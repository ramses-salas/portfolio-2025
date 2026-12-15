import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Image } from './Image'
import { VideoDialog, type VideoDialogRef } from './Video/VideoDialog'

interface YouTubeProps {
  id: string
  title: string
  /** A still saved with the site (not loaded from YouTube), shown through the
   * same WebGL shader as other images. */
  thumbnail: string
  thresholdWhite?: number
  thresholdGray?: number
}

/**
 * A YouTube video as a still with a Watch button, like the site's own videos.
 * Nothing loads from YouTube until it is played, in the same dialog the
 * project videos use.
 */
export function YouTube({
  id,
  title,
  thumbnail,
  thresholdWhite = 0.3,
  thresholdGray = 0.3,
}: YouTubeProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<VideoDialogRef>(null)
  const open = () => dialogRef.current?.open()

  return (
    <figure className="relative mx-auto my-8 max-w-2xl">
      <div
        className="cursor-hover cursor-pointer"
        onClick={open}
        data-cursor-text="WATCH"
      >
        <Image
          src={thumbnail}
          alt={title}
          thresholdWhite={thresholdWhite}
          thresholdGray={thresholdGray}
          loading="lazy"
          disableDialog
        />
      </div>
      <button
        type="button"
        onClick={open}
        className="border-texture font-pp-neue-montreal absolute bottom-2 left-2 z-10 flex cursor-pointer items-center gap-2 bg-transparent px-3 py-1 text-sm transition-opacity duration-300 [font-variant-ligatures:none] hover:opacity-60 lg:bottom-5 lg:left-5"
      >
        <svg aria-hidden viewBox="0 0 10 12" className="h-[0.75em] fill-current">
          <path d="M0 0 10 6 0 12Z" />
        </svg>
        {t('project.watch')}
      </button>
      <VideoDialog
        ref={dialogRef}
        src={`https://www.youtube.com/watch?v=${id}`}
      />
    </figure>
  )
}
