import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface AudioProps {
  src: string
  title: string
}

/** 75 → "1:15". Before the file has loaded, the duration shows as "-:--". */
function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return '-:--'
  const s = Math.floor(seconds)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/**
 * A sound recording in the same frame as the code blocks: a bar with the title
 * and the time, then play/pause and a line to seek with. The file only loads
 * once it is played.
 */
export function Audio({ src, title }: AudioProps) {
  const { t } = useTranslation()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(NaN)

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) void audio.play()
    else audio.pause()
  }

  const seek = (value: number) => {
    const audio = audioRef.current
    if (!audio || !Number.isFinite(duration)) return
    audio.currentTime = value
    setCurrent(value)
  }

  const progress = Number.isFinite(duration) && duration > 0 ? current / duration : 0

  return (
    <figure className="my-8 overflow-hidden border border-white/10 bg-[#08090a]">
      <div className="font-pp-neue-montreal flex items-center justify-between gap-4 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-xs tracking-wide text-gray-500">
        <figcaption className="truncate lowercase">{title}</figcaption>
        <span className="shrink-0 tabular-nums">
          {formatTime(current)} / {formatTime(duration)}
        </span>
      </div>

      <div className="flex items-center gap-4 px-4 py-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t('journal.pause') : t('journal.play')}
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-white/20 text-gray-300 transition-colors duration-300 hover:border-white/60 hover:text-white"
        >
          <svg aria-hidden viewBox="0 0 10 12" className="h-3 fill-current">
            {playing ? (
              <path d="M0 0h3.5v12H0zM6.5 0H10v12H6.5z" />
            ) : (
              <path d="M0 0 10 6 0 12Z" />
            )}
          </svg>
        </button>

        {/* The visible line is drawn underneath; the range input on top
            handles pointer and keyboard seeking, and is invisible. */}
        <div className="group relative h-8 flex-1">
          <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/15" />
          <div
            className="absolute top-1/2 left-0 h-px -translate-y-1/2 bg-white/80"
            style={{ width: `${progress * 100}%` }}
          />
          <div
            className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 bg-white opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ left: `${progress * 100}%` }}
          />
          <input
            type="range"
            min={0}
            max={Number.isFinite(duration) ? duration : 0}
            step={0.1}
            value={current}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label={title}
            aria-valuetext={`${formatTime(current)} / ${formatTime(duration)}`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>
      </div>

      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
      />
    </figure>
  )
}
