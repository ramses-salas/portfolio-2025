import type { ReactNode } from 'react'
import { textOf } from '../utils/textOf'

interface StrudelProps {
  /** A fenced code block with the Strudel code, as typed into the editor. */
  children: ReactNode
  title: string
  /** A short instruction shown under the editor, in the caption style. */
  note?: string
}

/** Strudel reads its code from the URL hash: UTF-8, base64, then URI-encoded. */
function codeToHash(code: string): string {
  const bytes = new TextEncoder().encode(code.trim())
  return encodeURIComponent(btoa(String.fromCharCode(...bytes)))
}

/**
 * A live Strudel editor (strudel.cc) with the given code loaded, ready to play
 * and edit. The same iframe Strudel's own embed makes; it loads only when
 * scrolled near, and makes no sound until it is played. The code comes from a
 * fenced block, because MDX strips the indentation of inline strings.
 */
export function Strudel({ children, title, note }: StrudelProps) {
  return (
    <figure className="my-8 flex flex-col gap-3">
      <figcaption className="font-pp-neue-montreal text-xs tracking-wide text-gray-500 uppercase">
        {title}
      </figcaption>
      <iframe
        src={`https://strudel.cc/#${codeToHash(textOf(children))}`}
        title={title}
        loading="lazy"
        allow="autoplay; midi"
        referrerPolicy="strict-origin-when-cross-origin"
        className="h-[420px] w-full border border-white/10"
      />
      {note && (
        <p className="font-pp-neue-montreal text-xs leading-relaxed tracking-wide text-gray-500 uppercase">
          {note}
        </p>
      )}
    </figure>
  )
}
