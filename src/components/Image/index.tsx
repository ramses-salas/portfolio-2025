import {
  ScrollScene,
  UseCanvas,
  useScrollRig,
  styles,
} from '@14islands/r3f-scroll-rig'
import { Suspense, useContext, useRef } from 'react'
import { WebGLImage } from './WebGLImage'
import { LoadingIndicator } from '../LoadingIndicatior'
import { ImageDialog, type ImageDialogRef } from './ImageDialog'
import type { MediaAsset } from '../../config/projects'
import { MediaAltContext } from './altContext'

interface ImageProps extends MediaAsset {
  loading?: 'eager' | 'lazy'
  className?: string
  /** Crop to fill the frame, focused at this x (0 left, 1 right). */
  cropX?: number
}

export function Image({
  src,
  alt,
  thresholdWhite,
  thresholdGray,
  mediaClass,
  loading = 'eager',
  disableDialog = false,
  className = '',
  cropX,
}: ImageProps) {
  const el = useRef<HTMLDivElement>(null!)
  const img = useRef<HTMLImageElement>(null)
  const dialogRef = useRef<ImageDialogRef>(null)
  const { hasSmoothScrollbar } = useScrollRig()
  const fallbackAlt = useContext(MediaAltContext)
  const altText = alt ?? fallbackAlt

  // Check if this image is preloaded
  const preloadedTextures =
    typeof window !== 'undefined' ? (window as any).__preloadedTextures : null
  const isPreloaded = preloadedTextures && preloadedTextures.has(src)

  const handleClick = () => {
    if (!disableDialog) {
      dialogRef.current?.open()
    }
  }

  return (
    <div className={className}>
      <div
        ref={el}
        className={`h-full w-full ${!disableDialog ? 'cursor-hover cursor-pointer' : ''}`}
        onClick={handleClick}
        data-cursor-text="ZOOM IN"
      >
        <img
          className={`${styles.hiddenWhenSmooth} ${mediaClass} h-full w-full object-cover`}
          ref={img}
          loading={loading}
          src={src}
          alt={altText}
          style={
            cropX === undefined
              ? undefined
              : { objectPosition: `${cropX * 100}% 50%` }
          }
        />
      </div>
      {hasSmoothScrollbar && (
        <UseCanvas>
          <ScrollScene track={el} debug={false}>
            {(props) => (
              <Suspense fallback={<LoadingIndicator {...props} />}>
                <WebGLImage
                  imgRef={img}
                  thresholdWhite={thresholdWhite}
                  thresholdGray={thresholdGray}
                  cropX={cropX}
                  {...props}
                />
              </Suspense>
            )}
          </ScrollScene>
        </UseCanvas>
      )}
      {!disableDialog && (
        <ImageDialog ref={dialogRef} src={src} alt={altText} />
      )}
    </div>
  )
}
