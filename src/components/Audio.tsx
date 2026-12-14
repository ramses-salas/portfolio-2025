interface AudioProps {
  src: string
  title: string
}

/** A sound recording with its title. The file only loads once it is played. */
export function Audio({ src, title }: AudioProps) {
  return (
    <figure className="mt-6 mb-6 flex flex-col gap-3">
      <figcaption className="font-pp-neue-montreal text-xs tracking-wide text-gray-500 uppercase">
        {title}
      </figcaption>
      <audio
        controls
        preload="none"
        src={src}
        aria-label={title}
        className="w-full [color-scheme:dark]"
      />
    </figure>
  )
}
