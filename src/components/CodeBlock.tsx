import { Children, isValidElement, useEffect, useState } from 'react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { textOf } from '../utils/textOf'

/*
 * Code blocks in MDX are highlighted at build time by rehype-pretty-code,
 * which wraps each fence in:
 *
 *   <figure data-rehype-pretty-code-figure>
 *     <figcaption data-rehype-pretty-code-title>   only with title="…"
 *     <pre data-language="…"><code>…</code></pre>
 *   </figure>
 *
 * CodeFigure turns that into a console frame: a bar with the title (or the
 * language) and a copy button, above the code itself.
 */

type DataProps = Record<string, unknown> & { children?: ReactNode }

function CopyButton({ text }: { text: string }) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(id)
  }, [copied])

  return (
    <button
      type="button"
      onClick={() =>
        navigator.clipboard?.writeText(text).then(() => setCopied(true))
      }
      className="cursor-pointer uppercase transition-colors duration-300 hover:text-white"
    >
      {copied ? t('journal.copied') : t('journal.copy')}
    </button>
  )
}

export function CodeFigure({ children, ...props }: ComponentProps<'figure'>) {
  if (!('data-rehype-pretty-code-figure' in props))
    return <figure {...props}>{children}</figure>

  const kids = Children.toArray(children).filter(
    isValidElement
  ) as ReactElement<DataProps>[]
  const caption = kids.find(
    (k) => 'data-rehype-pretty-code-title' in k.props
  )
  const pre = kids.find((k) => 'data-language' in k.props && k !== caption)
  const language = pre?.props['data-language']
  const plain = language === 'text' || language === 'plaintext'
  const label = caption?.props.children ?? (plain ? null : language)

  return (
    <figure className="mb-6 overflow-hidden border border-white/10 bg-[#08090a]">
      <div className="font-pp-neue-montreal flex items-center justify-between gap-4 border-b border-white/10 bg-white/[0.03] px-4 py-2 text-xs tracking-wide text-gray-500">
        <figcaption className="truncate lowercase">{label}</figcaption>
        <CopyButton text={textOf(pre?.props.children)} />
      </div>
      {pre}
    </figure>
  )
}

export function CodePre({ children, ...props }: ComponentProps<'pre'>) {
  return (
    <pre
      {...props}
      className="code-block font-pp-neue-montreal overflow-x-auto py-4 text-sm leading-relaxed"
    >
      {children}
    </pre>
  )
}

/** Block code keeps Shiki's props; inline `code` gets a quiet chip. */
export function Code({ children, ...props }: ComponentProps<'code'>) {
  if ('data-language' in props) return <code {...props}>{children}</code>
  return (
    <code className="font-pp-neue-montreal bg-white/10 px-1 py-0.5 text-[0.85em]">
      {children}
    </code>
  )
}
