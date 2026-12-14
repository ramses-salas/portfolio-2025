interface YouTubeProps {
  id: string
  title: string
}

/** A YouTube video, in the player that sets no cookies until it is played. */
export function YouTube({ id, title }: YouTubeProps) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}`}
      title={title}
      loading="lazy"
      allow="encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
      className="mb-6 aspect-video w-full"
    />
  )
}
