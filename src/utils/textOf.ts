import { isValidElement } from 'react'
import type { ReactNode } from 'react'

/** Plain text of rendered MDX, which may contain nested emphasis or code. */
export function textOf(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<{ children?: ReactNode }>(node))
    return textOf(node.props.children)
  return typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : ''
}
