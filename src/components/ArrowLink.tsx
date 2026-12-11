import { Link } from 'react-router-dom'
import { handleScrambleHover } from '../utils/scrambleText'

/** Drawn after every label. Change it here to change it across the site. */
const ARROW = '→'

interface ArrowLinkProps {
  to: string
  /** Link text, without the arrow. */
  label: string
  cursorText: string
  className?: string
}

/** Small uppercase link to another page, e.g. "View all projects →". */
export function ArrowLink({
  to,
  label,
  cursorText,
  className = '',
}: ArrowLinkProps) {
  return (
    <Link
      to={to}
      data-cursor-text={cursorText}
      onMouseEnter={handleScrambleHover}
      className={`font-pp-neue-montreal text-xs tracking-wide text-gray-500 uppercase transition-colors duration-300 hover:text-white ${className}`}
    >
      <span data-scramble={label}>{label}</span>{' '}
      <span aria-hidden>{ARROW}</span>
    </Link>
  )
}
