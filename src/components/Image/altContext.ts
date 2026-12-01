import { createContext } from 'react'

/**
 * Fallback alt text for images that don't set their own `alt`. Project pages
 * provide the project title, so gallery images written in MDX describe at
 * least which project they belong to. Pass `alt` on an `<Image>` to describe
 * the picture itself.
 */
export const MediaAltContext = createContext('')
